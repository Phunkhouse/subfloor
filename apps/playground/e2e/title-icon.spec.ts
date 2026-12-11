import { expect, test, type Locator, type Page } from '@playwright/test'

// SUB-91: a project's drawing before a Disclosure's and a dialog's title, hidden from the name, and
// a Disclosure title's own colour (R-170 in docs/SPEC.md).

/** The words of an element's own title, without the icon: their box from a text range. */
const wordsBox = (title: Locator) =>
  title.evaluate((el) => {
    const range = document.createRange()
    const text = [...el.childNodes].find(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim(),
    )!
    range.selectNodeContents(text)
    const box = range.getBoundingClientRect()
    return { left: box.left, right: box.right, top: box.top }
  })

const box = async (locator: Locator) => (await locator.boundingBox())!

/** The colour a CSS colour expression resolves to on `locator`. */
const resolved = (locator: Locator, colour: string) =>
  locator.evaluate((el, colour) => {
    const probe = document.createElement('span')
    probe.style.color = colour
    el.append(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }, colour)

async function loadDisclosure(page: Page) {
  await page.goto('/disclosure/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

for (const [id, dir] of [
  ['d-icon', 'ltr'],
  ['d-icon-rtl', 'rtl'],
  ['react-disclosure-icon', 'ltr'],
] as const) {
  test(`R-170: a disclosure's icon comes before its words and is not part of its name (${id})`, async ({
    page,
  }) => {
    await loadDisclosure(page)
    const summary = page.locator(`#${id} > summary`)
    const icon = summary.locator('.sf-disclosure__icon')
    await expect(icon).toHaveAttribute('aria-hidden', 'true')
    await expect(icon.locator('svg')).toBeVisible()
    // The words alone: the drawing's own <title> ("Calendar") stays out of the name.
    const name = {
      'd-icon': 'Plan a step 2',
      'd-icon-rtl': 'خطوة',
      'react-disclosure-icon': 'Questions',
    }[id]
    await expect(summary).toHaveAccessibleName(name)
    const title = summary.locator('.sf-disclosure__title')
    const words = await wordsBox(title)
    const drawn = await box(icon)
    // Before the words in reading order: left of them, right of them right to left.
    if (dir === 'ltr')
      expect(drawn.x + drawn.width).toBeLessThanOrEqual(words.left + 0.5)
    else expect(drawn.x).toBeGreaterThanOrEqual(words.right - 0.5)
    // On the title's first line, in its colour.
    expect(Math.abs(drawn.y - (await box(title)).y)).toBeLessThan(2)
    expect(await icon.evaluate((el) => getComputedStyle(el).color)).toBe(
      await title.evaluate((el) => getComputedStyle(el).color),
    )
  })
}

test("R-170: a disclosure title's own colour mutes its words and marker; without it, the text colour", async ({
  page,
}) => {
  await loadDisclosure(page)
  const muted = page.locator('#d-delete > summary')
  const plain = page.locator('#d-icon > summary')
  const colour = (summary: Locator) =>
    summary.evaluate((el) => ({
      words: getComputedStyle(el).color,
      marker: getComputedStyle(el, '::before').borderLeftColor,
    }))
  const quiet = await resolved(muted, 'var(--sf-color-muted)')
  expect(await colour(muted)).toEqual({ words: quiet, marker: quiet })
  const text = await resolved(plain, 'var(--sf-color-text)')
  expect(await colour(plain)).toEqual({ words: text, marker: text })
  expect(quiet).not.toBe(text)
})

for (const [path, opener, dialog] of [
  ['/modal/', '#open-icon-modal', '#icon-modal'],
  ['/modal/', '#react-open-icon', '#react-icon'],
] as const) {
  test(`R-170: a dialog's icon comes before its title and the title alone names it (${dialog})`, async ({
    page,
  }) => {
    // Measured at rest: the opening slide would move the parts between two measurements.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    await page.waitForFunction(() =>
      [...document.querySelectorAll('dialog[data-sf-dialog]')].every((d) =>
        d.hasAttribute('data-state'),
      ),
    )
    await expect(page.locator('section[data-hydrated]')).not.toHaveCount(0)
    await page.locator(opener).click()
    const open = page.locator(dialog)
    await expect(open).toHaveAttribute('data-state', 'open')
    await expect(
      page.getByRole('dialog', { name: 'Notices', exact: true }),
    ).toBeVisible()
    const title = open.locator('.sf-dialog__title')
    const icon = title.locator('.sf-dialog__icon')
    await expect(icon).toHaveAttribute('aria-hidden', 'true')
    await expect(icon.locator('svg')).toBeVisible()
    // In one go, so the icon, the words and the title are measured at the same moment.
    const at = await title.evaluate((el) => {
      const range = document.createRange()
      const text = [...el.childNodes].find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim(),
      )!
      range.selectNodeContents(text)
      return {
        icon: el.querySelector('.sf-dialog__icon')!.getBoundingClientRect(),
        words: range.getBoundingClientRect(),
        title: el.getBoundingClientRect(),
      }
    })
    expect(at.icon.right).toBeLessThanOrEqual(at.words.left + 0.5)
    expect(Math.abs(at.icon.top - at.title.top)).toBeLessThan(2)
  })
}

test('R-170: a dialog without an icon has none', async ({ page }) => {
  await page.goto('/modal/')
  await expect(page.locator('#demo-modal .sf-dialog__icon')).toHaveCount(0)
  await expect(page.locator('#d-icon')).toHaveCount(0)
  expect(
    await page
      .locator('#demo-modal .sf-dialog__title')
      .evaluate((el) => getComputedStyle(el).display),
  ).toBe('block')
})
