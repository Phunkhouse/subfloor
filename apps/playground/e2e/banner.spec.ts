import { expect, test, type Locator, type Page } from '@playwright/test'

// Banner and Note: requirements R-114 to R-117 and R-158 in docs/SPEC.md (Next.js's CSS build in
// apps/next-fixture).

async function load(page: Page) {
  await page.goto('/banner/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const style = (locator: Locator, property: string, pseudo?: string) =>
  locator.evaluate(
    (el, [name, part]) =>
      getComputedStyle(el, part ?? null).getPropertyValue(name!),
    [property, pseudo] as const,
  )

/**
 * Any CSS colour (also `color(srgb …)` from `color-mix()`, or `var(…)` resolved inside `where`, so
 * its `color-scheme` counts) as 0–255 RGB, by painting it on a canvas.
 */
const rgb = (where: Locator, colour: string) =>
  where.evaluate((el, value) => {
    const probe = document.createElement('i')
    probe.style.color = value
    el.append(probe)
    const resolved = getComputedStyle(probe).color
    probe.remove()
    const context = document.createElement('canvas').getContext('2d')!
    context.fillStyle = resolved
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }, colour)

/** The colour that `property` resolves to on `locator`, as 0–255 RGB. */
const colourOf = async (locator: Locator, property: string) =>
  rgb(locator, await style(locator, property))

function contrast(a: number[], b: number[]) {
  const luminance = (value: number[]) => {
    const [r, g, bl] = value.map((v) => {
      const c = v / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

/** The first opaque background at or above `locator`. */
const groundOf = (locator: Locator) =>
  locator.evaluate((el) => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      const { backgroundColor } = getComputedStyle(node)
      if (
        !/rgba\(.*,\s*0\)$/.test(backgroundColor) &&
        backgroundColor !== 'transparent'
      )
        return backgroundColor
    }
    return getComputedStyle(document.documentElement).backgroundColor
  })

test('R-114: a titled banner is a group named by its title; the icon is hidden', async ({
  page,
}) => {
  await load(page)
  const banner = page.getByRole('group', {
    name: 'Two orders wait for your answer',
  })
  await expect(banner).toHaveId('b-attention')
  await expect(
    banner.getByRole('button', { name: 'Open the orders' }),
  ).toBeVisible()
  await expect(banner.locator('.sf-banner__icon')).toHaveAttribute(
    'aria-hidden',
    'true',
  )
  // The title's id follows the banner's id (like Dialog).
  await expect(banner.locator('.sf-banner__title')).toHaveId(
    'b-attention-title',
  )
  // Without a title it is a plain block.
  await expect(page.locator('#b-done')).not.toHaveAttribute('role')
  await expect(page.locator('#b-done')).not.toHaveAttribute('aria-labelledby')
})

test('R-114: without a title, a name you give is kept', async ({ page }) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  await expect(
    page.getByRole('region', { name: 'Named by a heading on the page' }),
  ).toHaveId('b-hours')
  const react = page.getByRole('region', { name: 'Opening hours' })
  await expect(react).toHaveId('react-hours')
})

test('R-114: React: a heading title, and an alert after an action', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  const ready = page.getByRole('group', { name: 'Order 1042 is ready' })
  await expect(ready).toHaveId('react-banner')
  await expect(
    ready.getByRole('heading', { level: 3, name: 'Order 1042 is ready' }),
  ).toBeVisible()

  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.locator('#react-send').click()
  // An alert keeps the title as its name.
  await expect(
    page.getByRole('alert', { name: 'The order was not sent' }),
  ).toHaveId('react-failed')
  await expect(page.locator('#react-note')).toHaveRole('alert')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-115: each tone tints, draws its bar, and keeps the words readable (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    for (const [id, token] of [
      ['b-neutral', '--sf-color-muted'],
      ['b-attention', '--sf-color-attention'],
      ['b-problem', '--sf-color-danger'],
      ['b-done', '--sf-color-success'],
    ] as const) {
      const banner = page.locator(`#${id}`)
      const ground = await colourOf(banner, 'background-color')
      const bar = await colourOf(banner, 'border-left-color')
      expect(bar, id).toEqual(await rgb(banner, `var(${token})`))
      expect(ground, id).not.toEqual(
        await rgb(banner, 'var(--sf-color-surface)'),
      )
      await expect(banner).toHaveCSS('border-left-width', '4px')
      expect(contrast(bar, ground), `${id} bar`).toBeGreaterThanOrEqual(3)
      expect(
        contrast(await colourOf(banner, 'color'), ground),
        `${id} words`,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('R-115: right to left, the bar is on the right', async ({ page }) => {
  await load(page)
  const banner = page.locator('#b-rtl')
  await expect(banner).toHaveCSS('border-right-width', '4px')
  await expect(banner).toHaveCSS('border-left-width', '1px')
})

test('R-115: a dark section of a light page has a dark banner', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await load(page)
  const dark = page.locator('#b-dark')
  const ground = await colourOf(dark, 'background-color')
  expect(ground).not.toEqual(
    await colourOf(page.locator('#b-attention'), 'background-color'),
  )
  expect(
    contrast(await colourOf(dark, 'color'), ground),
  ).toBeGreaterThanOrEqual(4.5)
  expect(
    contrast(await colourOf(dark, 'border-left-color'), ground),
  ).toBeGreaterThanOrEqual(3)
})

test('R-115: in forced colours the banner keeps a border', async ({
  page,
}, info) => {
  test.skip(
    !info.project.name.includes('chromium'),
    'Playwright emulates forced colours only in Chromium.',
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const banner = page.locator('#b-problem')
  await expect(banner).toHaveCSS('border-top-style', 'solid')
  expect(await style(banner, 'border-top-color')).toBe(
    await style(banner, 'color'),
  )
})

const box = async (locator: Locator) => (await locator.boundingBox())!

test('R-116: with room, the action sits beside the words', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 })
  await load(page)
  const banner = page.locator('#b-attention')
  const text = await box(banner.locator('.sf-banner__text'))
  const action = await box(banner.locator('.sf-banner__action'))
  expect(action.x).toBeGreaterThanOrEqual(text.x + text.width)
  expect(action.y).toBeLessThan(text.y + text.height)
})

test('R-116: in a narrow column, the action goes under the words; the icon stays beside them', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 800 })
  await load(page)
  const banner = page.locator('#b-narrow')
  const icon = await box(banner.locator('.sf-banner__icon'))
  const main = await box(banner.locator('.sf-banner__main'))
  const text = await box(banner.locator('.sf-banner__text'))
  const action = await box(banner.locator('.sf-banner__action'))
  expect(action.y).toBeGreaterThanOrEqual(main.y + main.height)
  expect(icon.x + icon.width).toBeLessThanOrEqual(text.x)
  expect(Math.abs(icon.y - text.y)).toBeLessThan(4)
})

test('R-116: nothing is wider than a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await load(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  for (const banner of await page.locator('.sf-banner').all()) {
    const { x, width } = await box(banner)
    expect(x + width).toBeLessThanOrEqual(320)
  }
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-117: a note is small and muted; a problem note is red with a mark (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const hint = page.locator('#note-hint')
    await expect(hint).toHaveCSS('font-size', '14px')
    expect(await colourOf(hint, 'color')).toEqual(
      await rgb(hint, 'var(--sf-color-muted)'),
    )
    const problem = page.locator('#note-problem')
    expect(await colourOf(problem, 'color')).toEqual(
      await rgb(problem, 'var(--sf-color-danger)'),
    )
    expect(await style(problem, 'content', '::before')).toContain('!')
    await expect(problem).toBeVisible()
    expect(await style(problem, 'border-top-style', '::before')).toBe('solid')
    for (const note of [hint, problem]) {
      const ground = await rgb(note, await groundOf(note))
      expect(
        contrast(await colourOf(note, 'color'), ground),
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('R-117: size="inherit" keeps the size around it', async ({ page }) => {
  await load(page)
  await expect(page.locator('#note-inherit')).toHaveCSS('font-size', '18px')
})

test('gallery: the Banner card has a live one', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('group', { name: 'Two orders wait' })).toHaveId(
    'gallery-banner',
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('banners and notes are all there: named, tinted and marked', async ({
    page,
  }) => {
    await page.goto('/banner/')
    await expect(
      page.getByRole('group', { name: 'The order was not sent' }),
    ).toHaveCSS('border-left-width', '4px')
    expect(
      await style(page.locator('#note-problem'), 'content', '::before'),
    ).toContain('!')
  })
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-158: a tone's own pair of colours is used exactly (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
    const ground = 'light-dark(#fef3c7, #451a03)'
    const words = 'light-dark(#78350f, #fde68a)'
    for (const id of ['b-paired', 'react-paired']) {
      const banner = page.locator(`#${id}`)
      expect(await colourOf(banner, 'background-color'), id).toEqual(
        await rgb(banner, ground),
      )
      expect(await colourOf(banner, 'color'), id).toEqual(
        await rgb(banner, words),
      )
      // The icon takes the pair's words; the bar keeps the tone.
      expect(
        await colourOf(banner.locator('.sf-banner__icon'), 'color'),
        id,
      ).toEqual(await rgb(banner, words))
      expect(await colourOf(banner, 'border-left-color'), id).toEqual(
        await rgb(banner, 'var(--sf-color-attention)'),
      )
    }
    // Unset, the same tone keeps its mix, the text colour and a tone-coloured icon.
    const mixed = page.locator('#b-attention')
    expect(await colourOf(mixed, 'background-color')).toEqual(
      await rgb(
        mixed,
        'color-mix(in srgb, var(--sf-color-attention) var(--sf-banner-tint), var(--sf-color-surface))',
      ),
    )
    expect(await colourOf(mixed, 'color')).toEqual(
      await rgb(mixed, 'var(--sf-color-text)'),
    )
    expect(await colourOf(mixed.locator('.sf-banner__icon'), 'color')).toEqual(
      await rgb(mixed, 'var(--sf-color-attention)'),
    )
  })
}
