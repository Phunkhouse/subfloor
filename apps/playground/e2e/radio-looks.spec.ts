import { expect, test, type Locator, type Page } from '@playwright/test'

// RadioGroup's cards and tiles: requirements R-138 to R-141 and R-161 in docs/SPEC.md (no-JS in
// no-js.spec.ts). The rows themselves are choices.spec.ts.

async function load(page: Page) {
  await page.goto('/choices/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

/** The card or tile of a radio button. */
const card = (page: Page, id: string) =>
  page.locator(`.sf-choice:has(> #${id})`)

const box = async (locator: Locator) => (await locator.boundingBox())!

test('R-138: cards are native radio buttons, named by their label, described by their hint', async ({
  page,
}) => {
  await load(page)
  const group = page.locator('#theme-cards')
  await expect(group).toHaveRole('radiogroup')
  await expect(group).toHaveAttribute('data-look', 'cards')
  await expect(group.getByRole('radio')).toHaveCount(3)
  const light = page.locator('#theme-cards-0')
  await expect(light).toHaveAttribute('type', 'radio')
  await expect(light).toHaveAccessibleName('Light')
  await expect(light).toHaveAccessibleDescription(
    'Dark words on a light ground.',
  )
  await expect(light).toBeChecked()
  // The picture is the project's own, and screen readers skip it.
  const media = group.locator('.sf-choice__media')
  await expect(media).toHaveCount(3)
  for (const one of await media.all()) {
    await expect(one).toHaveAttribute('aria-hidden', 'true')
    await expect(one.locator('svg')).toHaveCount(1)
  }
  // React: a picture only where there is one.
  const react = page.locator('#react-cards')
  await expect(react).toHaveAttribute('data-look', 'cards')
  await expect(react.locator('.sf-choice__media')).toHaveCount(2)
  await expect(
    card(page, 'react-cards-2').locator('.sf-choice__media'),
  ).toHaveCount(0)
  // A group without a look keeps its markup: no box around the rows, no data-look.
  for (const id of ['plan', 'react-plan']) {
    await expect(page.locator(`#${id}`)).not.toHaveAttribute('data-look')
    await expect(page.locator(`#${id} .sf-choice-group__options`)).toHaveCount(
      0,
    )
  }
})

for (const id of ['theme-cards-1', 'react-cards-1']) {
  test(`R-138: ${id}: the whole card can be pressed, and is at least 44px tall`, async ({
    page,
  }) => {
    await load(page)
    const input = page.locator(`#${id}`)
    const place = card(page, id)
    await place.scrollIntoViewIfNeeded()
    const { width, height } = await box(place)
    expect(height).toBeGreaterThanOrEqual(44)
    await expect(input).not.toBeChecked()
    // A far corner: no text, no input.
    await place.click({ position: { x: width - 3, y: 3 } })
    await expect(input).toBeChecked()
    // The picture.
    await page.locator(`#${id.replace('-1', '-0')}`).check()
    // The picture: the label's cover takes the press there, as on the rest of the card.
    const media = await box(place.locator('.sf-choice__media'))
    await page.mouse.click(
      media.x + media.width / 2,
      media.y + media.height / 2,
    )
    await expect(input).toBeChecked()
  })
}

test('R-138: a link in a card opens, and React reports each choice once', async ({
  page,
}) => {
  await load(page)
  const log = page.locator('#react-log')
  await card(page, 'react-cards-1').click()
  await expect(page.locator('#react-cards-1')).toBeChecked()
  await expect(log).toHaveText('look dark')
  await page.locator('#react-cards-0-hint a').click()
  await expect(page).toHaveURL(/#light-example$/)
  // The link did not choose its card.
  await expect(page.locator('#react-cards-1')).toBeChecked()
  await expect(log).toHaveText('look dark')
  // Disabled stays the browser's.
  await card(page, 'plan-cards-2').click({ force: true })
  await expect(page.locator('#plan-cards-2')).not.toBeChecked()
})

test('R-139: cards fill equal columns, one where the group is narrow', async ({
  page,
}) => {
  await load(page)
  const group = page.locator('#theme-cards')
  const cards = group.locator('.sf-choice')
  const tops = async () =>
    Promise.all(
      (await cards.all()).map(async (one) => Math.round((await box(one)).y)),
    )
  // Three columns of at least 14rem fit 46rem with their gaps.
  await group.evaluate((el) => (el.style.width = '46rem'))
  expect(new Set(await tops()).size).toBe(1)
  const widths = await Promise.all(
    (await cards.all()).map(async (one) => Math.round((await box(one)).width)),
  )
  expect(new Set(widths).size).toBe(1)
  // Narrower than one card: one column, as wide as the group.
  await group.evaluate((el) => (el.style.width = '12rem'))
  expect(new Set(await tops()).size).toBe(3)
  expect(Math.round((await box(cards.first())).width)).toBe(
    Math.round((await box(group.locator('.sf-choice-group__options'))).width),
  )
})

test('R-139: the picture is beside the words in a wide card, above them in a narrow one', async ({
  page,
}) => {
  await load(page)
  const group = page.locator('#theme-cards')
  const place = async () => {
    const one = card(page, 'theme-cards-0')
    const media = await box(one.locator('.sf-choice__media'))
    const label = await box(one.locator('.sf-choice__label'))
    return { media, label }
  }
  // One column whose inside is wider than 16rem: beside, at the start.
  await group.evaluate((el) => (el.style.width = '22rem'))
  let { media, label } = await place()
  expect(media.x + media.width).toBeLessThanOrEqual(label.x)
  expect(Math.abs(media.y - label.y)).toBeLessThan(media.height)
  // Narrower: above, as wide as the card's inside.
  await group.evaluate((el) => (el.style.width = '15rem'))
  ;({ media, label } = await place())
  expect(media.y + media.height).toBeLessThanOrEqual(label.y)
  // The narrow demo shows the same without help.
  const narrow = card(page, 'narrow-cards-0')
  expect(
    (await box(narrow.locator('.sf-choice__media'))).y +
      (await box(narrow.locator('.sf-choice__media'))).height,
  ).toBeLessThanOrEqual((await box(narrow.locator('.sf-choice__label'))).y)

  // Right to left, the start is on the right.
  const rtl = page.locator('#rtl-cards')
  await rtl.evaluate((el) => (el.style.width = '22rem'))
  const rtlCard = card(page, 'rtl-cards-0')
  const rtlMedia = await box(rtlCard.locator('.sf-choice__media'))
  const rtlLabel = await box(rtlCard.locator('.sf-choice__label'))
  expect(rtlMedia.x).toBeGreaterThanOrEqual(rtlLabel.x + rtlLabel.width)
})

test('R-140: the chosen card has a thicker edge, and keeps its size', async ({
  page,
}) => {
  await load(page)
  const light = card(page, 'theme-cards-0')
  const dark = card(page, 'theme-cards-1')
  const checked = await style(
    page.locator('#theme-cards'),
    '--sf-radio-card-checked-border-color',
  )
  const edge = (one: Locator) =>
    one.evaluate((el) => {
      const own = getComputedStyle(el)
      return { color: own.borderTopColor, shadow: own.boxShadow }
    })
  const probe = await page.evaluate((colour) => {
    const i = document.body.appendChild(document.createElement('i'))
    i.style.color = colour
    const found = getComputedStyle(i).color
    i.remove()
    return found
  }, checked.trim())
  expect((await edge(light)).color).toBe(probe)
  expect((await edge(light)).shadow).toContain('inset')
  expect((await edge(dark)).shadow).toBe('none')
  const before = await box(dark)
  await dark.click()
  expect((await edge(dark)).shadow).toContain('inset')
  expect((await edge(light)).shadow).toBe('none')
  const after = await box(dark)
  const round = (n: number) => Math.round(n * 10) / 10
  expect([after.width, after.height].map(round)).toEqual(
    [before.width, before.height].map(round),
  )
})

test('R-140: disabled has a dashed edge, an error marks every card', async ({
  page,
}) => {
  await load(page)
  expect(await style(card(page, 'plan-cards-2'), 'border-top-style')).toBe(
    'dashed',
  )
  expect(await style(card(page, 'plan-cards-1'), 'border-top-style')).toBe(
    'solid',
  )
  const danger = await style(page.locator('#cards-error-error'), 'color')
  for (const id of ['cards-error-0', 'cards-error-1'])
    expect(await style(card(page, id), 'border-top-color')).toBe(danger)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-140: the chosen edge and ring have 3:1 against the surface (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const surface = await style(card(page, 'theme-cards-0'), 'background-color')
    const edge = await style(card(page, 'theme-cards-0'), 'border-top-color')
    expect(contrast(edge, surface)).toBeGreaterThanOrEqual(3)
    const ring = (
      await style(card(page, 'colour-tiles-0'), 'box-shadow')
    ).match(/rgba?\([^)]+\)/g)!
    expect(contrast(ring.at(-1)!, surface)).toBeGreaterThanOrEqual(3)
  })
}

test('R-140: hover tints the card, not the radio', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('mobile-'), 'needs a mouse')
  await load(page)
  const dark = card(page, 'theme-cards-1')
  expect(await style(dark, 'background-image')).toBe('none')
  await dark.hover({ position: { x: 5, y: 5 } })
  expect(await style(dark, 'background-image')).toContain('gradient')
  expect(await style(page.locator('#theme-cards-1'), 'box-shadow')).not.toMatch(
    /rgba?\([^)]*\) 0px 0px 0px 4px/,
  )
})

for (const [group, first, next] of [
  ['theme-cards', 'theme-cards-0', 'theme-cards-1'],
  ['colour-tiles', 'colour-tiles-0', 'colour-tiles-1'],
] as const) {
  test(`R-140, R-141: ${group}: the focus ring is around the card or tile, after keys only`, async ({
    page,
  }) => {
    await load(page)
    const ring = (id: string) => style(card(page, id), 'outline-style')
    await card(page, next).click()
    expect(await ring(next)).toBe('none')
    // WebKit does not focus a radio button that was pressed.
    await page.locator(`#${next}`).focus()
    await page.keyboard.press('ArrowUp')
    await expect(page.locator(`#${first}`)).toBeFocused()
    await expect(page.locator(`#${first}`)).toBeChecked()
    expect(await ring(first)).toBe('solid')
    expect(await ring(next)).toBe('none')
    // Not on the radio as well.
    expect(await style(page.locator(`#${first}`), 'outline-style')).toBe('none')
    if (group === 'colour-tiles') {
      // Outside the chosen ring.
      const offset = parseFloat(
        await style(card(page, first), 'outline-offset'),
      )
      expect(offset).toBeGreaterThan(4)
    }
  })
}

test('R-141: tiles are squares of their token, never under the touch target', async ({
  page,
}) => {
  await load(page)
  const tiles = page.locator('#colour-tiles .sf-choice')
  await expect(tiles).toHaveCount(4)
  for (const tile of await tiles.all()) {
    const { width, height } = await box(tile)
    expect([Math.round(width), Math.round(height)]).toEqual([44, 44])
  }
  const group = page.locator('#colour-tiles')
  await group.evaluate((el) =>
    el.style.setProperty('--sf-radio-tile-size', '4rem'),
  )
  expect(Math.round((await box(tiles.first())).height)).toBe(64)
  await group.evaluate((el) =>
    el.style.setProperty('--sf-radio-tile-size', '1rem'),
  )
  expect(Math.round((await box(tiles.first())).width)).toBe(44)
  // They wrap in a narrow group.
  await group.evaluate((el) => {
    el.style.removeProperty('--sf-radio-tile-size')
    el.style.width = '8rem'
  })
  const tops = await Promise.all(
    (await tiles.all()).map(async (one) => Math.round((await box(one)).y)),
  )
  expect(new Set(tops).size).toBeGreaterThan(1)
})

test('R-141: a tile with a picture shows only it; its name is read out; one without shows its name', async ({
  page,
}) => {
  await load(page)
  const amber = page.locator('#colour-tiles-1')
  await expect(amber).toHaveAccessibleName('Amber')
  await expect(amber).toHaveAccessibleDescription('Warm.')
  for (const part of ['label[for="colour-tiles-1"]', '#colour-tiles-1-hint']) {
    const { width, height } = await box(page.locator(part))
    expect(width * height).toBeLessThanOrEqual(1)
  }
  const s = page.locator('label[for="size-tiles-0"]')
  await expect(s).toBeVisible()
  expect((await box(s)).width).toBeGreaterThan(4)
  // The name is in the middle of its tile.
  const tile = await box(card(page, 'size-tiles-0'))
  const name = await box(s)
  expect(
    Math.abs(name.x + name.width / 2 - (tile.x + tile.width / 2)),
  ).toBeLessThan(2)
  expect(
    Math.abs(name.y + name.height / 2 - (tile.y + tile.height / 2)),
  ).toBeLessThan(2)
})

test('R-141: a press and arrow keys choose; the chosen tile has a ring; disabled cannot be chosen', async ({
  page,
}) => {
  await load(page)
  const shadow = (id: string) => style(card(page, id), 'box-shadow')
  expect(await shadow('colour-tiles-0')).not.toBe('none')
  // The gap is the ground's colour, by its own token.
  await page
    .locator('#colour-tiles')
    .evaluate((el) =>
      el.style.setProperty('--sf-radio-tile-ring-gap-color', 'rgb(1, 2, 3)'),
    )
  expect(await shadow('colour-tiles-0')).toMatch(
    /^rgb\(1, 2, 3\) 0px 0px 0px 2px, /,
  )
  expect(await shadow('colour-tiles-1')).toBe('none')
  await card(page, 'colour-tiles-1').click()
  await expect(page.locator('#colour-tiles-1')).toBeChecked()
  expect(await shadow('colour-tiles-1')).not.toBe('none')
  expect(await shadow('colour-tiles-0')).toBe('none')
  // WebKit does not focus a radio button that was pressed.
  await page.locator('#colour-tiles-1').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#colour-tiles-2')).toBeChecked()
  // The disabled one cannot be pressed. (Where the arrows go past it is the browser's.)
  await card(page, 'colour-tiles-3').click({ force: true })
  await expect(page.locator('#colour-tiles-3')).not.toBeChecked()
  await expect(page.locator('#colour-tiles-2')).toBeChecked()
  // React too.
  await card(page, 'react-tiles-2').click()
  await expect(page.locator('#react-tiles-2')).toBeChecked()
  await expect(page.locator('#react-log')).toHaveText('colour rose')
})

test('R-140, R-141: the chosen card and tile show in forced colours', async ({
  page,
}, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  for (const [chosen, other] of [
    ['theme-cards-0', 'theme-cards-1'],
    ['colour-tiles-0', 'colour-tiles-1'],
  ] as const) {
    const width = (id: string) => style(card(page, id), 'border-top-width')
    expect(await width(chosen)).toBe('3px')
    expect(await width(other)).toBe('1px')
    expect(await style(card(page, chosen), 'border-top-color')).not.toBe(
      await style(card(page, other), 'border-top-color'),
    )
  }
  // The card keeps its size: the thicker edge takes its room from the padding.
  const dark = card(page, 'theme-cards-1')
  const before = await box(dark)
  await dark.click()
  expect(await style(dark, 'border-top-width')).toBe('3px')
  const after = await box(dark)
  const round = (n: number) => Math.round(n * 10) / 10
  expect([after.width, after.height].map(round)).toEqual(
    [before.width, before.height].map(round),
  )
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

/** A corner card's parts: its inside (within border and padding), the radio, the picture, the
 * name's own lines (its text, not its box) and the room the name keeps at its end. */
const corner = (page: Page, id: string) =>
  card(page, id).evaluate((el) => {
    const own = getComputedStyle(el)
    const outer = el.getBoundingClientRect()
    const px = (value: string) => parseFloat(value)
    const inside = {
      left: outer.left + px(own.borderLeftWidth) + px(own.paddingLeft),
      right: outer.right - px(own.borderRightWidth) - px(own.paddingRight),
      top: outer.top + px(own.borderTopWidth) + px(own.paddingTop),
    }
    const rect = (part: Element | null) => {
      if (!part) return null
      const { left, right, top, bottom } = part.getBoundingClientRect()
      return { left, right, top, bottom }
    }
    const label = el.querySelector('.sf-choice__label')!
    const range = document.createRange()
    range.selectNodeContents(label)
    const lines = [...range.getClientRects()].map(
      ({ left, right, top, bottom }) => ({ left, right, top, bottom }),
    )
    const input = el.querySelector('.sf-choice__input')!
    return {
      inside,
      input: rect(input)!,
      position: getComputedStyle(input).position,
      media: rect(el.querySelector('.sf-choice__media')),
      label: rect(label)!,
      lines,
      lineHeight: px(getComputedStyle(label).lineHeight),
    }
  })

type Box = { left: number; right: number; top: number; bottom: number }
const overlaps = (a: Box, b: Box) =>
  a.left < b.right - 0.5 &&
  b.left < a.right - 0.5 &&
  a.top < b.bottom - 0.5 &&
  b.top < a.bottom - 0.5

test("R-161: the radio sits in a card's top end corner, beside the picture and words or over the picture", async ({
  page,
}) => {
  await load(page)
  const group = page.locator('#corner-cards')
  await expect(group).toHaveAttribute('data-indicator', 'corner')
  // Wide: the picture beside the words, both from the card's start edge.
  await group.evaluate((el) => (el.style.width = '22rem'))
  for (const id of ['corner-cards-0', 'corner-cards-1']) {
    const one = await corner(page, id)
    expect(one.position).toBe('absolute')
    expect(Math.abs(one.input.right - one.inside.right)).toBeLessThan(1)
    // Level with the name's first line.
    const line = one.lines[0]!
    expect(
      Math.abs(
        (one.input.top + one.input.bottom) / 2 - (line.top + line.bottom) / 2,
      ),
    ).toBeLessThan(2)
    expect(Math.abs(one.media!.left - one.inside.left)).toBeLessThan(1)
    expect(one.media!.right).toBeLessThanOrEqual(one.label.left)
    // The name never runs under the radio, also when it wraps.
    for (const text of one.lines) expect(overlaps(text, one.input)).toBe(false)
  }
  expect((await corner(page, 'corner-cards-1')).lines.length).toBeGreaterThan(1)

  // Narrow: the picture above the words, as wide as the card's inside, the radio over its corner.
  await group.evaluate((el) => (el.style.width = '15rem'))
  for (const id of ['corner-cards-0', 'corner-narrow-0']) {
    const one = await corner(page, id)
    expect(Math.abs(one.media!.left - one.inside.left)).toBeLessThan(1)
    expect(Math.abs(one.media!.right - one.inside.right)).toBeLessThan(1)
    expect(Math.abs(one.input.right - one.inside.right)).toBeLessThan(1)
    expect(Math.abs(one.input.top - one.media!.top)).toBeLessThan(
      one.lineHeight,
    )
    expect(one.media!.bottom).toBeLessThanOrEqual(one.label.top)
    expect(Math.abs(one.label.left - one.inside.left)).toBeLessThan(1)
  }
  // The smaller radio from --sf-choice-size, still in the corner.
  const small = await corner(page, 'corner-narrow-0')
  expect(Math.round(small.input.right - small.input.left)).toBe(16)

  // Without a picture: the words start at the card's edge.
  const plain = await corner(page, 'corner-plain-0')
  expect(Math.abs(plain.label.left - plain.inside.left)).toBeLessThan(1)
  expect(Math.abs(plain.input.right - plain.inside.right)).toBeLessThan(1)
  for (const text of plain.lines)
    expect(overlaps(text, plain.input)).toBe(false)

  // Right to left: the radio top left, the picture from the right edge.
  const rtl = page.locator('#corner-rtl')
  await rtl.evaluate((el) => (el.style.width = '22rem'))
  const mirrored = await corner(page, 'corner-rtl-0')
  expect(Math.abs(mirrored.input.left - mirrored.inside.left)).toBeLessThan(1)
  expect(Math.abs(mirrored.media!.right - mirrored.inside.right)).toBeLessThan(
    1,
  )
  expect(mirrored.media!.left).toBeGreaterThanOrEqual(mirrored.label.right)

  // React draws the same; cards without the option keep the radio before the words.
  await expect(page.locator('#react-corner')).toHaveAttribute(
    'data-indicator',
    'corner',
  )
  expect((await corner(page, 'react-corner-0')).position).toBe('absolute')
  await expect(page.locator('#theme-cards')).not.toHaveAttribute(
    'data-indicator',
  )
  expect((await corner(page, 'theme-cards-0')).position).toBe('relative')
})

test('R-161: a corner card is pressed anywhere, and the chosen one keeps both cues', async ({
  page,
}) => {
  await load(page)
  const input = page.locator('#corner-plain-1')
  const place = card(page, 'corner-plain-1')
  await place.scrollIntoViewIfNeeded()
  const { width, height } = await box(place)
  expect(height).toBeGreaterThanOrEqual(44)
  await expect(input).not.toBeChecked()
  // The far bottom corner, away from the radio.
  await place.click({ position: { x: 3, y: height - 3 } })
  await expect(input).toBeChecked()
  expect(await style(place, 'box-shadow')).toContain('inset')
  expect(await style(card(page, 'corner-plain-0'), 'box-shadow')).toBe('none')
  // The radio itself.
  const other = page.locator('#corner-plain-0')
  await other.click()
  await expect(other).toBeChecked()
  expect(await style(card(page, 'corner-plain-0'), 'box-shadow')).toContain(
    'inset',
  )
  expect(width).toBeGreaterThan(0)
  // React reports each choice once.
  await card(page, 'react-corner-0').click()
  await expect(page.locator('#react-corner-0')).toBeChecked()
  await expect(page.locator('#react-log')).toHaveText('corner light')
})

test('R-161: in forced colours the corner radio keeps its place and its marks', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const one = await corner(page, 'corner-plain-0')
  expect(Math.abs(one.input.right - one.inside.right)).toBeLessThan(1)
  // Its drawn edge, and the chosen card's thick one (WebKit has no `forced-color-adjust` to read).
  const input = page.locator('#corner-plain-0')
  expect(await style(input, 'border-top-style')).toBe('solid')
  await card(page, 'corner-plain-0').click()
  await expect(input).toBeChecked()
  expect(await style(card(page, 'corner-plain-0'), 'border-top-width')).toBe(
    '3px',
  )
  const moved = await corner(page, 'corner-plain-0')
  expect(Math.abs(moved.input.right - moved.inside.right)).toBeLessThan(1)
})
