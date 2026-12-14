import { expect, test, type Locator, type Page } from '@playwright/test'

// SUB-94: a project's own marker in place of the kit's, turned by the kit, and a summary with no
// hover fill (R-177 and R-178 in docs/SPEC.md; Next.js's CSS build in apps/next-fixture).

async function load(page: Page) {
  await page.goto('/disclosure/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const summary = (page: Page, id: string) => page.locator(`#${id} > summary`)
const own = (page: Page, id: string) =>
  page.locator(`#${id} > summary > .sf-disclosure__marker`)

/**
 * Where the drawing points, from its drawn path: the chevron `M4 6l4 4 4-4` points down, so its
 * tip, the path's middle point, lies past the middle of its two ends in that direction.
 */
const pointing = (locator: Locator) =>
  locator.evaluate((el) => {
    const path = el.querySelector('path')!
    const length = path.getTotalLength()
    const matrix = path.getScreenCTM()!
    const at = (distance: number) =>
      path.getPointAtLength(distance).matrixTransform(matrix)
    const [a, tip, b] = [at(0), at(length / 2), at(length)]
    const dx = tip.x - (a.x + b.x) / 2
    const dy = tip.y - (a.y + b.y) / 2
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left'
    return dy > 0 ? 'down' : 'up'
  })

const box = async (locator: Locator) => (await locator.boundingBox())!

test('R-177: your own marker takes the place of the kit’s, hidden from the name', async ({
  page,
}) => {
  await load(page)
  for (const id of ['d-chevron', 'd-chevron-end', 'react-disclosure-chevron']) {
    await expect(own(page, id)).toHaveAttribute('aria-hidden', 'true')
    // The kit's triangle is gone, and the drawing's own <title> stays out of the name.
    expect(
      await summary(page, id).evaluate(
        (el) => getComputedStyle(el, '::before').content,
      ),
    ).toBe('none')
  }
  await expect(summary(page, 'd-chevron-end')).toHaveAccessibleName(
    'Why do you keep the data?',
  )
  await expect(summary(page, 'react-disclosure-chevron')).toHaveAccessibleName(
    'Who can see it?',
  )
  await expect(summary(page, 'd-chevron')).toHaveAccessibleName(
    'Archived accounts 2',
  )
  // In the marker's colour: the text's, by default.
  const colours = await own(page, 'd-chevron').evaluate((el) => [
    getComputedStyle(el).color,
    getComputedStyle(el.closest('summary')!).color,
  ])
  expect(colours[0]).toBe(colours[1])
})

for (const [id, dir, closed] of [
  ['d-chevron', 'ltr', 'right'],
  ['d-chevron-rtl', 'rtl', 'left'],
  // dir="rtl" on an English page: Next.js's CSS build would miss it with `:dir()` (SUB-38).
  ['d-chevron-rtl-en', 'rtl', 'left'],
] as const) {
  test(`R-177: before the title it points to the end of the line while closed, down while open (${id})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page)
    const marker = own(page, id)
    const title = page.locator(`#${id} .sf-disclosure__title`)
    expect(await pointing(marker)).toBe(closed)
    // Before the title, on the reading side.
    const [m, t] = [await box(marker), await box(title)]
    if (dir === 'ltr') expect(m.x + m.width).toBeLessThanOrEqual(t.x + 0.5)
    else expect(m.x).toBeGreaterThanOrEqual(t.x + t.width - 0.5)
    await summary(page, id).click()
    expect(await pointing(marker)).toBe('down')
  })
}

for (const id of ['d-chevron-end', 'react-disclosure-chevron']) {
  test(`R-177: with marker="end" it is at the row's end, down while closed and up while open (${id})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page)
    const marker = own(page, id)
    expect(await pointing(marker)).toBe('down')
    const [m, row] = [await box(marker), await box(summary(page, id))]
    const padding = await summary(page, id).evaluate((el) =>
      parseFloat(getComputedStyle(el).paddingRight),
    )
    expect(
      Math.abs(row.x + row.width - padding - (m.x + m.width)),
    ).toBeLessThan(1)
    await summary(page, id).click()
    expect(await pointing(marker)).toBe('up')
  })
}

test('R-177: an open one starts turned', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  expect(await pointing(own(page, 'd-chevron-end-open'))).toBe('up')
  expect(await pointing(own(page, 'd-chevron-open'))).toBe('down')
})

test('R-177: it turns over the motion duration, and not at all with reduced motion', async ({
  page,
}) => {
  const turn = () =>
    own(page, 'd-chevron-end').evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        property: style.transitionProperty,
        time: style.transitionDuration,
      }
    })
  await load(page)
  expect(await turn()).toEqual({ property: 'rotate', time: '0.2s' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect((await turn()).time).toBe('0s')
})

test('R-177: your own marker shows in forced colours', async ({
  page,
}, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const [stroke, canvas] = await own(page, 'd-chevron-end').evaluate((el) => {
    const probe = document.createElement('span')
    probe.style.color = 'Canvas'
    el.append(probe)
    const result = [
      getComputedStyle(el.querySelector('svg')!).stroke,
      getComputedStyle(probe).color,
    ]
    probe.remove()
    return result
  })
  expect(stroke).not.toBe('none')
  expect(stroke).not.toBe(canvas)
  expect((await box(own(page, 'd-chevron-end'))).width).toBeGreaterThan(8)
})

test('R-178: with the hover token transparent, the summary does not fill under a mouse; the focus ring stays', async ({
  page,
}, info) => {
  test.skip(info.project.name.startsWith('mobile-'), 'needs a mouse')
  await load(page)
  const fill = (id: string) =>
    summary(page, id).evaluate((el) => getComputedStyle(el).backgroundColor)
  await summary(page, 'd-chevron-end').hover()
  expect(await fill('d-chevron-end')).toBe('rgba(0, 0, 0, 0)')
  // One without the token still fills.
  await summary(page, 'd-basic').hover()
  expect(await fill('d-basic')).not.toBe('rgba(0, 0, 0, 0)')
  // A key: the ring shows on it.
  await summary(page, 'd-chevron-end').focus()
  await page.keyboard.press('Shift')
  expect(
    await summary(page, 'd-chevron-end').evaluate(
      (el) => getComputedStyle(el).outlineStyle,
    ),
  ).toBe('solid')
})

test('R-178: by default the token is the hover colour', async ({ page }) => {
  await load(page)
  const [token, hover] = await summary(page, 'd-basic').evaluate((el) => {
    const probe = (colour: string) => {
      const span = document.createElement('span')
      span.style.color = colour
      el.append(span)
      const value = getComputedStyle(span).color
      span.remove()
      return value
    }
    return [
      probe('var(--sf-disclosure-summary-hover-bg)'),
      probe('var(--sf-color-hover)'),
    ]
  })
  expect(token).toBe(hover)
})
