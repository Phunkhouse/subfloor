import { expect, test, type Locator, type Page } from '@playwright/test'

// EmptyState: requirements R-122 to R-125 and R-130 in docs/SPEC.md (Next.js's CSS build in
// apps/next-fixture).

async function load(page: Page) {
  await page.goto('/empty-state/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

/** Any CSS colour, resolved inside `where` (so its `color-scheme` counts), as 0–255 RGB. */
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

const box = async (locator: Locator) => (await locator.boundingBox())!

test('R-122: a title at the page level, the words, then the action; no role, not live', async ({
  page,
}) => {
  await load(page)
  const empty = page.locator('#e-basic')
  await expect(
    empty.getByRole('heading', { level: 4, name: 'No projects yet' }),
  ).toBeVisible()
  await expect(empty.getByRole('link', { name: 'New project' })).toBeVisible()
  expect(
    await empty.evaluate((el) =>
      [
        ...el.querySelectorAll(
          '.sf-empty-state__title, .sf-empty-state__body, .sf-empty-state__action',
        ),
      ].map((part) => part.className),
    ),
  ).toEqual([
    'sf-empty-state__title',
    'sf-empty-state__body',
    'sf-empty-state__action',
  ])
  expect(await empty.getAttribute('role')).toBeNull()
  expect(await empty.getAttribute('aria-live')).toBeNull()
  // Without titleAs the title is a paragraph, not a heading.
  const plain = page.locator('#react-empty-center .sf-empty-state__title')
  expect(await plain.evaluate((el) => el.tagName)).toBe('P')
  // Only words: no title, no action, no picture.
  const words = page.locator('#e-words')
  await expect(words).toHaveText('No history collected yet.')
  await expect(
    words.locator('.sf-empty-state__title, .sf-empty-state__action'),
  ).toHaveCount(0)
  // The picture is hidden from screen readers.
  await expect(page.locator('#e-art .sf-empty-state__art')).toHaveAttribute(
    'aria-hidden',
    'true',
  )
})

test('R-123: the picture sits beside the words with room, above them without', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 800 })
  await load(page)
  const wide = page.locator('#e-art')
  const art = await box(wide.locator('.sf-empty-state__art'))
  const text = await box(wide.locator('.sf-empty-state__text'))
  expect(art.x + art.width).toBeLessThanOrEqual(text.x)
  expect(art.y).toBeLessThan(text.y + text.height)
  expect(text.y).toBeLessThan(art.y + art.height)
  // An svg is sized by --sf-empty-state-art-size (8rem).
  expect(art.width).toBeCloseTo(128, 0)

  const narrow = page.locator('#e-art-narrow')
  const above = await box(narrow.locator('.sf-empty-state__art'))
  const under = await box(narrow.locator('.sf-empty-state__text'))
  expect(above.y + above.height).toBeLessThanOrEqual(under.y)
  expect(above.width).toBeCloseTo(128, 0)
})

test('R-123: centred, everything in one column', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 })
  await load(page)
  const empty = page.locator('#e-center')
  const own = await box(empty)
  const middle = own.x + own.width / 2
  let bottom = 0
  for (const part of [
    '.sf-empty-state__art',
    '.sf-empty-state__title',
    '.sf-empty-state__body',
    '#e-center-action',
  ]) {
    const { x, y, width } = await box(empty.locator(part))
    expect(Math.abs(x + width / 2 - middle), part).toBeLessThan(2)
    expect(y, part).toBeGreaterThanOrEqual(bottom)
    bottom = y
  }
  await expect(empty.locator('.sf-empty-state__body')).toHaveCSS(
    'text-align',
    'center',
  )
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-124: a dashed box, the title in the text colour and the words muted, readable (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    for (const id of ['e-basic', 'e-dark']) {
      const empty = page.locator(`#${id}`)
      await expect(empty).toHaveCSS('border-top-style', 'dashed')
      await expect(empty).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      const ground = await rgb(empty, 'var(--sf-color-surface)')
      const title = empty.locator('.sf-empty-state__title')
      const body = empty.locator('.sf-empty-state__body')
      expect(await colourOf(title, 'color'), id).toEqual(
        await rgb(empty, 'var(--sf-color-text)'),
      )
      expect(await colourOf(body, 'color'), id).toEqual(
        await rgb(empty, 'var(--sf-color-muted)'),
      )
      expect(
        contrast(await colourOf(body, 'color'), ground),
        id,
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(await colourOf(title, 'color'), ground),
        id,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('R-124: a dark section of a light page has dark words', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await load(page)
  const words = (id: string) =>
    colourOf(page.locator(`#${id} .sf-empty-state__body`), 'color')
  expect(await words('e-dark')).not.toEqual(await words('e-basic'))
})

test('R-124: tokens make it a filled card', async ({ page }) => {
  await load(page)
  const card = page.locator('#e-card')
  await expect(card).toHaveCSS('border-top-style', 'solid')
  expect(await style(card, 'background-color')).not.toBe('rgba(0, 0, 0, 0)')
})

test('R-124: in forced colours the border stays visible', async ({
  page,
}, info) => {
  test.skip(
    !info.project.name.includes('chromium'),
    'Playwright emulates forced colours only in Chromium.',
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const empty = page.locator('#e-basic')
  await expect(empty).toHaveCSS('border-top-style', 'dashed')
  expect(await style(empty, 'border-top-color')).toBe(
    await style(empty, 'color'),
  )
})

test('R-125: nothing is wider than a 320px screen; the action goes under the words', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await load(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  for (const empty of await page.locator('.sf-empty-state').all()) {
    const { x, width } = await box(empty)
    expect(x + width).toBeLessThanOrEqual(320)
  }
  const long = page.locator('#e-long')
  const body = await box(long.locator('.sf-empty-state__body'))
  const action = await box(long.locator('.sf-empty-state__action'))
  expect(action.y).toBeGreaterThanOrEqual(body.y + body.height)
  for (const link of await long.getByRole('link').all()) {
    const { x, width } = await box(link)
    expect(x + width).toBeLessThanOrEqual(320)
  }
})

test('R-122: React: a picture, a title, words and an action, as in Astro', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  const empty = page.locator('#react-empty')
  await expect(
    empty.getByRole('heading', { level: 3, name: 'No sites yet' }),
  ).toBeVisible()
  await expect(empty.locator('.sf-empty-state__art')).toHaveAttribute(
    'aria-hidden',
    'true',
  )
  await expect(empty.getByRole('link', { name: 'Add a site' })).toBeVisible()
  await expect(page.locator('#react-empty-center')).toHaveAttribute(
    'data-align',
    'center',
  )
  expect(await empty.getAttribute('data-align')).toBeNull()
})

test('gallery: the Empty state card has a live one', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.locator('#gallery-empty-state .sf-empty-state__title'),
  ).toHaveText('No orders yet')
})

test('R-130: its own inner gaps move only themselves', async ({ page }) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  const px = (locator: Locator, value: string) =>
    locator.evaluate((el, length) => {
      const probe = document.createElement('i')
      probe.style.display = 'block'
      probe.style.width = length
      el.append(probe)
      const width = probe.getBoundingClientRect().width
      probe.remove()
      return width
    }, value)

  // Unset: as before, --sf-space-3 between the parts and --sf-space-2 between the actions.
  const basic = page.locator('#e-basic')
  await expect(basic.locator('.sf-empty-state__text')).toHaveCSS(
    'row-gap',
    `${await px(basic, 'var(--sf-space-3)')}px`,
  )
  await expect(basic.locator('.sf-empty-state__action')).toHaveCSS(
    'column-gap',
    `${await px(basic, 'var(--sf-space-2)')}px`,
  )

  for (const id of ['e-plain', 'react-empty-plain']) {
    const plain = page.locator(`#${id}`)
    // No box, in a card of the page's own.
    await expect(plain, id).toHaveCSS('border-top-width', '0px')
    // The words sit 0.375rem under the title, the second action 1rem after the first. Only the
    // buttons and links count: an Astro Button brings its <script> along.
    const title = await box(plain.locator('.sf-empty-state__title'))
    const words = await box(plain.locator('.sf-empty-state__body'))
    expect(words.y - (title.y + title.height), id).toBeCloseTo(
      await px(plain, '0.375rem'),
      0,
    )
    const actions = plain.locator('.sf-empty-state__action > :is(a, button)')
    const first = await box(actions.nth(0))
    const second = await box(actions.nth(1))
    if (Math.abs(first.y - second.y) < 1) {
      expect(second.x - (first.x + first.width), id).toBeCloseTo(
        await px(plain, '1rem'),
        0,
      )
    } else {
      // Wrapped on a narrow screen: the same gap, under each other.
      expect(second.y - (first.y + first.height), id).toBeCloseTo(
        await px(plain, '1rem'),
        0,
      )
    }
    // Neither moved the gap beside the picture, nor the buttons inside.
    await expect(plain, id).toHaveCSS(
      'row-gap',
      `${await px(plain, 'var(--sf-space-4)')}px`,
    )
  }
  // A button inside keeps the kit's padding.
  expect(await style(page.locator('#e-plain-first'), 'padding-left')).toBe(
    await style(page.locator('#e-basic-action'), 'padding-left'),
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every empty state is there, with its picture and action', async ({
    page,
  }) => {
    await page.goto('/empty-state/')
    await expect(page.locator('#e-basic-action')).toBeVisible()
    await expect(
      page.locator('#react-empty .sf-empty-state__art svg'),
    ).toHaveCount(1)
    await expect(page.locator('#react-empty-action')).toBeVisible()
    await expect(page.locator('#e-basic')).toHaveCSS(
      'border-top-style',
      'dashed',
    )
  })
})
