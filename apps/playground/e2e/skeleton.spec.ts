import { expect, test, type Locator, type Page } from '@playwright/test'

// Skeleton: requirements R-110 to R-113 in docs/SPEC.md (Next.js's CSS build in apps/next-fixture).

async function load(page: Page) {
  await page.goto('/skeleton/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const style = (locator: Locator, property: string, pseudo?: string) =>
  locator.evaluate(
    (el, [name, part]) =>
      getComputedStyle(el, part ?? null).getPropertyValue(name!),
    [property, pseudo] as const,
  )

const height = async (locator: Locator) => (await locator.boundingBox())!.height

/** A colour as `rgb()`, resolved inside `where`, so its `color-scheme` counts. */
const resolve = (where: Locator, value: string) =>
  where.evaluate((el, colour) => {
    const probe = document.createElement('i')
    probe.style.color = colour
    el.append(probe)
    const { color } = getComputedStyle(probe)
    probe.remove()
    return color
  }, value)

const parse = (colour: string) =>
  colour
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number)

function contrast(a: number[], b: number[]) {
  const luminance = (rgb: number[]) => {
    const [r, g, bl] = rgb.map((v) => {
      const c = v / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

test('R-110: a busy region says once what is loading; its shapes are hidden', async ({
  page,
}) => {
  await load(page)
  const card = page.locator('#card-skeleton')
  await expect(card).toHaveAttribute('aria-busy', 'true')
  await expect(card).toMatchAriaSnapshot(`- status: Loading the order…`)
  // The inner part says nothing more.
  await expect(page.locator('#people')).toMatchAriaSnapshot(
    `- status: Loading the people…`,
  )
  await expect(page.locator('#people-more')).toHaveAttribute(
    'aria-busy',
    'true',
  )
  await expect(page.locator('#people-more [role="status"]')).toHaveCount(0)

  // Hidden from sight: no room taken.
  const label = card.locator('.sf-skeleton__label')
  const box = (await label.boundingBox())!
  expect(box.width * box.height).toBeLessThanOrEqual(1)

  // Nothing in a skeleton takes focus.
  const focusable = await page
    .locator('.sf-skeleton')
    .evaluateAll((all) =>
      all.flatMap((el) =>
        [...el.querySelectorAll<HTMLElement>('*')].filter(
          (each) => each.tabIndex >= 0,
        ),
      ),
    )
  expect(focusable).toHaveLength(0)
  for (const shape of await page
    .locator('#card-skeleton :is(.sf-skeleton__line, .sf-skeleton__box)')
    .all())
    await expect(shape).toHaveAttribute('aria-hidden', 'true')
})

test('R-111: a skeleton is as tall as the content it stands for', async ({
  page,
}) => {
  await load(page)
  const skeleton = page.locator('#card-skeleton')
  const content = page.locator('#card-content')
  // Each line is one line of the text it stands for: a title, or body text.
  expect(
    await height(skeleton.locator('.sf-skeleton__line.title')),
  ).toBeCloseTo(await height(content.locator('.title')), 0)
  expect(
    await height(skeleton.locator('.sf-skeleton__line:not(.title)').first()),
  ).toBeCloseTo(await height(content.locator('p:not(.title)').first()), 0)
  // A box is a control's height unless given one.
  expect(await height(skeleton.locator('.sf-skeleton__box'))).toBeCloseTo(
    await height(content.locator('.sf-button')),
    0,
  )
  expect(await height(skeleton)).toBeCloseTo(await height(content), 0)

  // The bar sits in the middle of its line, at the token's share of the font size.
  const title = skeleton.locator('.sf-skeleton__line.title')
  const fontSize = parseFloat(await style(title, 'font-size'))
  expect(parseFloat(await style(title, 'height', '::before'))).toBeCloseTo(
    fontSize * 0.75,
    0,
  )
  const top = parseFloat(await style(title, 'margin-top', '::before'))
  expect(top).toBeGreaterThan(0)
  expect(
    parseFloat(await style(title, 'margin-bottom', '::before')),
  ).toBeCloseTo(top, 1)
})

test('R-111: widths, and round shapes', async ({ page }) => {
  await load(page)
  const skeleton = page.locator('#card-skeleton')
  const card = (await skeleton.boundingBox())!
  const inner = card.width - 2 * 16 - 2
  const title = (await skeleton.locator('.title').boundingBox())!
  expect(title.width).toBeCloseTo(inner * 0.5, 0)

  const avatar = page.locator('#people .avatar').first()
  const box = (await avatar.boundingBox())!
  expect(box.width).toBeCloseTo(40, 0)
  expect(box.height).toBeCloseTo(40, 0)
  await expect(avatar).toHaveCSS('border-radius', '999px')
})

test('R-111: a 60% line by default, a whole-column box, never wider than the column', async ({
  page,
}) => {
  await load(page)
  const sizes = await page.evaluate(() => {
    const column = document.createElement('div')
    column.style.width = '200px'
    column.innerHTML = `
      <span class="sf-skeleton__line" aria-hidden="true"></span>
      <span class="sf-skeleton__box" aria-hidden="true"></span>
      <span class="sf-skeleton__box" aria-hidden="true" style="width: 500px"></span>`
    document.querySelector('main')!.append(column)
    const widths = [...column.children].map(
      (el) => el.getBoundingClientRect().width,
    )
    const box = column.children[1]!.getBoundingClientRect().height
    const target = parseFloat(
      getComputedStyle(column).getPropertyValue('--sf-touch-target'),
    )
    column.remove()
    return { widths, box, target }
  })
  expect(sizes.widths).toEqual([120, 200, 200])
  expect(sizes.box).toBe(sizes.target)
})

test('R-111: in a plain block parent, each line is one line, its bar centred', async ({
  page,
}) => {
  // Flex and grid parents hide it: there, the bar's margins cannot leave the line.
  await load(page)
  const lines = await page.evaluate(() => {
    const column = document.createElement('div')
    column.className = 'sf-skeleton'
    column.style.cssText = 'font-size: 20px; line-height: 30px'
    column.innerHTML = `
      <span class="sf-skeleton__line" aria-hidden="true"></span>
      <span class="sf-skeleton__line" aria-hidden="true"></span>`
    document.querySelector('main')!.append(column)
    const outer = column.getBoundingClientRect()
    const result = [...column.children].map((line) => {
      const box = line.getBoundingClientRect()
      const bar = getComputedStyle(line, '::before')
      return {
        top: box.top - outer.top,
        height: box.height,
        bar: parseFloat(bar.height),
        above: parseFloat(bar.marginTop),
        below: parseFloat(bar.marginBottom),
      }
    })
    const height = outer.height
    column.remove()
    return { result, height }
  })
  expect(lines.height).toBeCloseTo(60, 1)
  lines.result.forEach((line, index) => {
    expect(line.top).toBeCloseTo(index * 30, 1)
    expect(line.height).toBeCloseTo(30, 1)
    expect(line.bar).toBeCloseTo(15, 1)
    expect(line.above).toBeCloseTo(7.5, 1)
    expect(line.below).toBeCloseTo(7.5, 1)
  })
})

test('R-111: nothing is wider than a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await load(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
})

test('R-112: the shapes pulse, and stand still with reduced motion', async ({
  page,
}) => {
  await load(page)
  const shapes = page.locator(
    '#card-skeleton :is(.sf-skeleton__line, .sf-skeleton__box)',
  )
  for (const shape of await shapes.all())
    await expect(shape).toHaveCSS('animation-name', 'sf-skeleton-pulse')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const shape of await shapes.all())
    await expect(shape).toHaveCSS('animation-name', 'none')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-113: the shapes stand out from the surface (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const box = page.locator('#card-skeleton .sf-skeleton__box')
    const surface = parse(await resolve(box, 'var(--sf-color-surface)'))
    const shape = parse(await style(box, 'background-color'))
    const border = parse(await resolve(box, 'var(--sf-color-border)'))
    expect(shape).toEqual(border)
    expect(contrast(shape, surface)).toBeGreaterThan(1.15)
    await expect(box).toHaveCSS('border-radius', '4px')
    const line = page.locator('#card-skeleton .sf-skeleton__line').first()
    expect(parse(await style(line, 'background-color', '::before'))).toEqual(
      shape,
    )
  })
}

test('R-113: a dark section of a light page has dark shapes', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await load(page)
  const dark = page.locator('#dark .sf-skeleton__box')
  const light = page.locator('#card-skeleton .sf-skeleton__box')
  const [darkColour, lightColour] = await Promise.all([
    style(dark, 'background-color'),
    style(light, 'background-color'),
  ])
  expect(darkColour).not.toBe(lightColour)
  expect(
    contrast(
      parse(darkColour),
      parse(await resolve(dark, 'var(--sf-color-surface)')),
    ),
  ).toBeGreaterThan(1.15)
})

test('R-113: in forced colours the shapes stay visible', async ({
  page,
}, info) => {
  test.skip(
    !info.project.name.includes('chromium'),
    'Playwright emulates forced colours only in Chromium.',
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const box = page.locator('#card-skeleton .sf-skeleton__box')
  const line = page.locator('#card-skeleton .sf-skeleton__line').first()
  // Forced colours change a probe's colour too, so GrayText cannot be resolved for comparison.
  const colours = [
    await style(box, 'background-color'),
    await style(line, 'background-color', '::before'),
  ]
  expect(colours[0]).not.toBe('rgba(0, 0, 0, 0)')
  expect(colours[1]).toBe(colours[0])
  expect(colours[0]).not.toBe(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  )
})

test('React: the skeleton gives way to the content, and comes back', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  const card = page.locator('#react-card')
  await expect(card).toHaveAttribute('aria-busy', 'true')
  await expect(card).toMatchAriaSnapshot(`- status: Loading the order…`)
  await expect(card.locator('.sf-skeleton__line').last()).toHaveCSS(
    'width',
    '240px',
  )

  await page.locator('#react-card-load').click()
  await expect(card).not.toHaveAttribute('aria-busy')
  await expect(card).toContainText('Order 1042')

  await page.locator('#react-card-load').click()
  await expect(card).toHaveAttribute('aria-busy', 'true')
})

test('gallery: the Skeleton card has a live one', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#gallery-skeleton')).toHaveAttribute(
    'aria-busy',
    'true',
  )
  await expect(page.locator('#gallery-skeleton .sf-skeleton__box')).toHaveCSS(
    'animation-name',
    'sf-skeleton-pulse',
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the skeleton is all there: busy, labelled, drawn and pulsing', async ({
    page,
  }) => {
    await page.goto('/skeleton/')
    const card = page.locator('#card-skeleton')
    await expect(card).toHaveAttribute('aria-busy', 'true')
    await expect(card).toMatchAriaSnapshot(`- status: Loading the order…`)
    const box = card.locator('.sf-skeleton__box')
    await expect(box).toHaveCSS('animation-name', 'sf-skeleton-pulse')
    expect(await height(box)).toBeGreaterThan(0)
  })
})
