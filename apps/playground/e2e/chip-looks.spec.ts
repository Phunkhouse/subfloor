import { expect, test, type Locator, type Page } from '@playwright/test'

// RadioGroup's and CheckboxGroup's chips: requirements R-143 to R-145 in docs/SPEC.md (no-JS in
// no-js.spec.ts). Cards and tiles are radio-looks.spec.ts.

async function load(page: Page) {
  await page.goto('/choices/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

/** The tick before a chip's words: its label's `::before`. */
const tick = (page: Page, id: string) =>
  page
    .locator(`label[for="${id}"]`)
    .evaluate((el) => getComputedStyle(el, '::before').display)

/** The chip of an input. */
const chip = (page: Page, id: string) =>
  page.locator(`.sf-choice:has(> #${id})`)

const box = async (locator: Locator) => (await locator.boundingBox())!

/** A colour as the browser computes it, to compare with a computed style. */
const computed = (page: Page, colour: string) =>
  page.evaluate((value) => {
    const i = document.body.appendChild(document.createElement('i'))
    i.style.color = value
    const found = getComputedStyle(i).color
    i.remove()
    return found
  }, colour.trim())

test('R-143: chips are native radio buttons or checkboxes, named by their label and count', async ({
  page,
}) => {
  await load(page)
  const category = page.locator('#category-chips')
  await expect(category).toHaveRole('radiogroup')
  await expect(category).toHaveAttribute('data-look', 'chips')
  await expect(category.getByRole('radio')).toHaveCount(5)
  await expect(page.locator('#category-chips-0')).toBeChecked()
  // The count is a Count inside the label: part of the name.
  await expect(page.locator('#category-chips-1')).toHaveAccessibleName(
    'Bread 8',
  )
  await expect(
    page.locator('label[for="category-chips-1"] .sf-count.sf-choice__count'),
  ).toHaveText('8')
  // The description is read out, not shown.
  const cakes = page.locator('#category-chips-2')
  await expect(cakes).toHaveAccessibleDescription('Whole only.')
  const hint = await box(page.locator('#category-chips-2-hint'))
  expect(hint.width * hint.height).toBeLessThanOrEqual(1)

  const diet = page.locator('#diet-chips')
  await expect(diet).toHaveAttribute('data-look', 'chips')
  await expect(diet.getByRole('checkbox')).toHaveCount(3)
  await expect(page.locator('#vegan')).toHaveAccessibleName('Vegan 5')
  await expect(page.locator('#vegan')).toBeChecked()
  // No count, no Count.
  await expect(page.locator('label[for="nut-free"] .sf-count')).toHaveCount(0)

  // React: the same markup.
  await expect(page.locator('#react-chips')).toHaveAttribute(
    'data-look',
    'chips',
  )
  await expect(page.locator('#react-chips-1')).toHaveAccessibleName('Bread 8')
  await expect(page.locator('#react-filter')).toHaveAttribute(
    'data-look',
    'chips',
  )
  await expect(page.locator('#react-vegan')).toHaveAccessibleName('Vegan 5')
  // A count of 0 is a count.
  await expect(page.locator('#react-nut-free')).toHaveAccessibleName(
    'Nut-free 0',
  )
})

for (const id of ['category-chips-1', 'react-chips-1']) {
  test(`R-143: ${id}: the whole chip can be pressed, and is at least 44px tall`, async ({
    page,
  }) => {
    await load(page)
    const input = page.locator(`#${id}`)
    const place = chip(page, id)
    const { width, height } = await box(place)
    expect(height).toBeGreaterThanOrEqual(44)
    await expect(input).not.toBeChecked()
    // Past the count, by the end of the pill.
    await place.click({ position: { x: width - 6, y: height / 2 } })
    await expect(input).toBeChecked()
    await expect(page.locator(`#${id.replace('-1', '-0')}`)).not.toBeChecked()
  })
}

test('R-143: checkbox chips go on and off, and React reports each change once', async ({
  page,
}) => {
  await load(page)
  const gluten = page.locator('#gluten-free')
  await chip(page, 'gluten-free').click()
  await expect(gluten).toBeChecked()
  await expect(page.locator('#vegan')).toBeChecked()
  await chip(page, 'gluten-free').click()
  await expect(gluten).not.toBeChecked()

  const log = page.locator('#react-log')
  await chip(page, 'react-chips-3').click()
  await expect(log).toHaveText('category desserts')
  await chip(page, 'react-gluten-free').scrollIntoViewIfNeeded()
  await chip(page, 'react-gluten-free').click()
  await expect(page.locator('#react-gluten-free')).toBeChecked()
  await expect(log).toHaveText('category desserts, diet gluten-free true')
})

test('R-143: disabled cannot be chosen; the keyboard is the browser’s', async ({
  page,
}) => {
  await load(page)
  await chip(page, 'category-chips-4').click({ force: true })
  await expect(page.locator('#category-chips-4')).not.toBeChecked()
  await expect(page.locator('#category-chips-0')).toBeChecked()
  // Arrow keys choose a radio chip.
  await page.locator('#category-chips-0').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#category-chips-1')).toBeChecked()
  await expect(page.locator('#category-chips-1')).toBeFocused()
  // Space ticks a checkbox chip.
  await page.locator('#nut-free').focus()
  await page.keyboard.press('Space')
  await expect(page.locator('#nut-free')).toBeChecked()
})

test('R-144: the chosen chip is filled and has a tick; the others neither', async ({
  page,
}) => {
  await load(page)
  const group = page.locator('#category-chips')
  const fill = await computed(page, await style(group, '--sf-chip-checked-bg'))
  const ink = await computed(
    page,
    await style(group, '--sf-chip-checked-color'),
  )
  const all = chip(page, 'category-chips-0')
  const bread = chip(page, 'category-chips-1')
  expect(await style(all, 'background-color')).toBe(fill)
  expect(await style(all, 'color')).toBe(ink)
  expect(await tick(page, 'category-chips-0')).toBe('block')
  expect(await style(bread, 'background-color')).not.toBe(fill)
  expect(await tick(page, 'category-chips-1')).toBe('none')
  await bread.click()
  expect(await style(bread, 'background-color')).toBe(fill)
  expect(await tick(page, 'category-chips-1')).toBe('block')
  expect(await tick(page, 'category-chips-0')).toBe('none')
  // Checkboxes too.
  expect(await tick(page, 'vegan')).toBe('block')
  expect(await tick(page, 'gluten-free')).toBe('none')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-144: the chosen fill has 3:1 against the surface, its words 4.5:1 (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const surface = await style(
      chip(page, 'category-chips-1'),
      'background-color',
    )
    const chosen = chip(page, 'category-chips-0')
    const fill = await style(chosen, 'background-color')
    expect(contrast(fill, surface)).toBeGreaterThanOrEqual(3)
    expect(contrast(await style(chosen, 'color'), fill)).toBeGreaterThanOrEqual(
      4.5,
    )
    // The chip's edge, unchosen, is a control's: 3:1 as well.
    expect(
      contrast(
        await style(chip(page, 'category-chips-1'), 'border-top-color'),
        surface,
      ),
    ).toBeGreaterThanOrEqual(3)
  })
}

test('R-144: disabled has a dashed edge, an error marks every chip', async ({
  page,
}) => {
  await load(page)
  expect(await style(chip(page, 'category-chips-4'), 'border-top-style')).toBe(
    'dashed',
  )
  expect(await style(chip(page, 'category-chips-1'), 'border-top-style')).toBe(
    'solid',
  )
  const danger = await style(page.locator('#chips-error-error'), 'color')
  for (const id of ['milk', 'eggs'])
    expect(await style(chip(page, id), 'border-top-color')).toBe(danger)
})

test('R-144: hover tints the chip', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('mobile-'), 'needs a mouse')
  await load(page)
  const bread = chip(page, 'category-chips-1')
  expect(await style(bread, 'background-image')).toBe('none')
  await bread.hover()
  expect(await style(bread, 'background-image')).toContain('gradient')
})

test('R-144: the focus ring is around the chip, after keys only', async ({
  page,
}) => {
  await load(page)
  const ring = (id: string) => style(chip(page, id), 'outline-style')
  await chip(page, 'category-chips-1').click()
  expect(await ring('category-chips-1')).toBe('none')
  // WebKit does not focus a radio button that was pressed.
  await page.locator('#category-chips-1').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#category-chips-0')).toBeFocused()
  expect(await ring('category-chips-0')).toBe('solid')
  expect(await ring('category-chips-1')).toBe('none')
  expect(await style(page.locator('#category-chips-0'), 'outline-style')).toBe(
    'none',
  )
})

test('R-144: the chosen chip shows in forced colours', async ({
  page,
}, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const width = (id: string) => style(chip(page, id), 'border-top-width')
  expect(await width('category-chips-0')).toBe('3px')
  expect(await width('category-chips-1')).toBe('1px')
  expect(await tick(page, 'category-chips-0')).toBe('block')
  const mark = await page
    .locator('label[for="category-chips-0"]')
    .evaluate((el) => getComputedStyle(el, '::before').backgroundColor)
  expect(mark).not.toBe('rgba(0, 0, 0, 0)')
})

test('R-145: chips wrap in a narrow group, from the start, also right to left', async ({
  page,
}) => {
  await load(page)
  const group = page.locator('#category-chips')
  await group.evaluate((el) => (el.style.width = '12rem'))
  const chips = await group.locator('.sf-choice').all()
  const boxes = await Promise.all(chips.map(box))
  expect(new Set(boxes.map((b) => Math.round(b.y))).size).toBeGreaterThan(1)
  const options = await box(group.locator('.sf-choice-group__options'))
  for (const one of boxes) {
    expect(one.x).toBeGreaterThanOrEqual(options.x - 0.5)
    expect(one.x + one.width).toBeLessThanOrEqual(
      options.x + options.width + 0.5,
    )
  }
  // Right to left, the first chip is at the right, its tick before the words.
  const rtl = page.locator('#rtl-chips')
  const first = await box(chip(page, 'rtl-chips-0'))
  const second = await box(chip(page, 'rtl-chips-1'))
  expect(first.x).toBeGreaterThan(second.x)
  // The tick, then the words, then the count, from the right.
  const medium = page.locator('label[for="rtl-chips-1"]')
  const count = await box(medium.locator('.sf-count'))
  const label = await box(medium)
  expect(count.x - label.x).toBeLessThan(label.x + label.width - count.x)
  await expect(rtl).toHaveAttribute('data-look', 'chips')
})

for (const [id, chosen] of [
  ['day-chips', 'day-chips-6'],
  ['react-filter', 'react-halal'],
] as const) {
  test(`R-145: ${id}: with scroll, one row that scrolls and starts at the chosen chip`, async ({
    page,
  }) => {
    await load(page)
    const row = page.locator(`#${id} .sf-choice-group__options`)
    await expect(row).toHaveAttribute('data-sf-scroll-row', '')
    const chips = await row.locator('.sf-choice').all()
    const tops = await Promise.all(
      chips.map(async (one) => Math.round((await box(one)).y)),
    )
    expect(new Set(tops).size).toBe(1)
    expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
      true,
    )
    // The chosen chip is in sight, so the row was scrolled to it.
    await expect
      .poll(() => row.evaluate((el) => el.scrollLeft))
      .toBeGreaterThan(0)
    const place = await box(row)
    const one = await box(chip(page, chosen))
    expect(one.x).toBeGreaterThanOrEqual(place.x - 1)
    expect(one.x + one.width).toBeLessThanOrEqual(place.x + place.width + 1)
  })
}

test('R-145: the row follows the chosen chip', async ({ page }) => {
  await load(page)
  const row = page.locator('#day-chips .sf-choice-group__options')
  await expect
    .poll(() => row.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0)
  // Back to the first day by the arrow keys (WebKit does not wrap from the last).
  await page.locator('#day-chips-6').focus()
  for (let step = 0; step < 6; step++) await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#day-chips-0')).toBeChecked()
  await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeLessThan(2)
})

/** The WCAG contrast of two opaque `rgb()` colours. */
function contrast(a: string, b: string): number {
  const luminance = (colour: string) => {
    const [r, g, bl] = colour
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map((part) => {
        const c = Number(part) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}
