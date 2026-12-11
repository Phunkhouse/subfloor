import { expect, test, type Locator, type Page } from '@playwright/test'

// Tag and Count: requirements R-118 to R-121, R-128, R-129 and R-167 in docs/SPEC.md (Next.js's CSS build in
// apps/next-fixture).

async function load(page: Page) {
  await page.goto('/tag/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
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

/** The contrast of `locator`'s words on its own ground. */
const wordsOnGround = async (locator: Locator) =>
  contrast(
    await colourOf(locator, 'color'),
    await colourOf(locator, 'background-color'),
  )

const box = async (locator: Locator) => (await locator.boundingBox())!

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-118: each tone tints the tag and keeps its words readable (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    for (const [id, token] of [
      ['t-neutral', '--sf-color-muted'],
      ['t-attention', '--sf-color-attention'],
      ['t-problem', '--sf-color-danger'],
      ['t-done', '--sf-color-success'],
    ] as const) {
      const tag = page.locator(`#${id}`)
      const ground = await colourOf(tag, 'background-color')
      expect(ground, id).toEqual(
        await rgb(
          tag,
          `color-mix(in srgb, var(${token}) var(--sf-tag-tint), var(--sf-color-surface))`,
        ),
      )
      expect(ground, id).not.toEqual(await rgb(tag, 'var(--sf-color-surface)'))
      expect(await wordsOnGround(tag), id).toBeGreaterThanOrEqual(4.5)
    }
    for (const id of ['c-neutral', 'c-attention']) {
      expect(
        await wordsOnGround(page.locator(`#${id}`)),
        id,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-167: at a 22% tint the kit's tones are stronger and still read (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    for (const tone of ['neutral', 'attention', 'problem', 'done']) {
      const tag = page.locator(`#t22-${tone}`)
      const ground = await colourOf(tag, 'background-color')
      // 22%, not the default: a different ground from the same tone at 12%.
      expect(ground, tone).not.toEqual(
        await colourOf(page.locator(`#t-${tone}`), 'background-color'),
      )
      expect(await wordsOnGround(tag), tone).toBeGreaterThanOrEqual(4.5)
    }
    expect(
      await wordsOnGround(page.locator('#c22-attention')),
    ).toBeGreaterThanOrEqual(4.5)
  })
}

test('R-118: a dark section of a light page has dark tags', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await load(page)
  for (const id of ['t-dark-attention', 't-dark-done']) {
    const tag = page.locator(`#${id}`)
    expect(await colourOf(tag, 'background-color'), id).toEqual(
      await rgb(
        tag,
        `color-mix(in srgb, var(--sf-color-${id === 't-dark-done' ? 'success' : 'attention'}) var(--sf-tag-tint), var(--sf-color-surface))`,
      ),
    )
    expect(await wordsOnGround(tag), id).toBeGreaterThanOrEqual(4.5)
  }
  // The same tone outside the dark section is a different colour.
  expect(
    await colourOf(page.locator('#t-dark-attention'), 'background-color'),
  ).not.toEqual(
    await colourOf(page.locator('#t-attention'), 'background-color'),
  )
})

test('R-118: one line, its words centred when a row stretches it', async ({
  page,
}) => {
  await load(page)
  const tag = page.locator('#t-row')
  const row = await box(page.locator('#t-stretch'))
  const own = await box(tag)
  expect(own.height).toBeCloseTo(row.height, 0)
  const words = await tag.evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    const { top, height } = range.getBoundingClientRect()
    return top + height / 2
  })
  expect(Math.abs(words - (own.y + own.height / 2))).toBeLessThan(2)
  // One line: no taller than its line and padding at its own size.
  const single = await box(page.locator('#t-attention'))
  expect(single.height).toBeLessThan(26)
  await expect(page.locator('#t-attention')).toHaveCSS('white-space', 'nowrap')
})

test('R-118, R-128: in forced colours a tag and a count keep an edge', async ({
  page,
}, info) => {
  test.skip(
    !info.project.name.includes('chromium'),
    'Playwright emulates forced colours only in Chromium.',
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  for (const id of ['t-problem', 'c-attention']) {
    const words = page.locator(`#${id}`)
    await expect(words).toHaveCSS('outline-style', 'solid')
    expect(await style(words, 'outline-color'), id).toBe(
      await style(words, 'color'),
    )
  }
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-119: a project's own tone tints from its colour (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    for (const id of ['t-deal', 'react-deal']) {
      const tag = page.locator(`#${id}`)
      expect(await colourOf(tag, 'background-color'), id).toEqual(
        await rgb(
          tag,
          'color-mix(in srgb, light-dark(#6d28d9, #c4b5fd) var(--sf-tag-tint), var(--sf-color-surface))',
        ),
      )
      expect(await wordsOnGround(tag), id).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('R-120: outlined, a dot, an icon, and a tag in a definition list', async ({
  page,
}) => {
  await load(page)
  const outlined = page.locator('#t-outlined')
  await expect(outlined).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(outlined).toHaveCSS('outline-style', 'solid')
  expect(await colourOf(outlined, 'outline-color')).not.toEqual(
    await rgb(outlined, 'var(--sf-color-surface)'),
  )
  expect(await colourOf(outlined, 'outline-color')).not.toEqual(
    await colourOf(page.locator('#t-outlined-problem'), 'outline-color'),
  )
  for (const outline of [outlined, page.locator('#t-outlined-problem')]) {
    const ground = await rgb(outline, 'var(--sf-color-surface)')
    expect(
      contrast(await colourOf(outline, 'color'), ground),
    ).toBeGreaterThanOrEqual(4.5)
  }

  const dot = page.locator('#t-dot .sf-tag__dot')
  await expect(dot).toHaveAttribute('aria-hidden', 'true')
  const { width, height } = await box(dot)
  expect(width).toBeGreaterThan(4)
  expect(width).toBeCloseTo(height, 0)
  const icon = page.locator('#t-icon .sf-tag__icon')
  await expect(icon).toHaveAttribute('aria-hidden', 'true')
  expect((await box(icon.locator('svg'))).width).toBeGreaterThan(8)
  await expect(page.locator('#t-dot')).toHaveText('Waiting')

  const dd = page.locator('#t-dd')
  expect(await dd.evaluate((el) => el.tagName)).toBe('DD')
  await expect(dd).toHaveClass(/sf-tag/)
  await expect(page.getByRole('definition')).toHaveText('Before discounts')
})

test('R-120: React: a dot, an icon and a tone, as in Astro', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  const tag = page.locator('#react-tag')
  await expect(tag).toHaveAttribute('data-tone', 'done')
  await expect(tag.locator('.sf-tag__dot')).toHaveAttribute(
    'aria-hidden',
    'true',
  )
  await expect(tag).toHaveText('Delivered')
  await expect(page.locator('#react-icon .sf-tag__icon')).toHaveAttribute(
    'aria-hidden',
    'true',
  )
  expect(
    (await box(page.locator('#react-icon .sf-tag__icon svg'))).width,
  ).toBeGreaterThan(8)
})

test('R-121: a count is round for one digit, its digits all as wide', async ({
  page,
}) => {
  await load(page)
  const one = page.locator('#c-strong')
  const { width, height } = await box(one)
  expect(width).toBeCloseTo(height, 0)
  await expect(page.locator('#c-neutral')).toHaveCSS(
    'font-variant-numeric',
    'tabular-nums',
  )
  // Wider for more digits, never narrower than round.
  expect((await box(page.locator('#c-wide'))).width).toBeGreaterThan(width)
})

test('R-121: the label is read after the number, and only read', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('#c-attention')).toHaveText('7 accounts')
  const label = page.locator('#c-attention .sf-count__label')
  expect((await box(label)).width).toBeLessThanOrEqual(1)
  await expect(
    page.getByRole('heading', { name: 'Needs attention 7 accounts' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Orders 3 new' })).toHaveId(
    'c-button',
  )
  await expect(
    page.getByRole('heading', { name: 'Not in a project 5 accounts' }),
  ).toBeVisible()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-121: a strong count is solid and readable (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    for (const [id, token] of [
      ['c-strong', '--sf-color-danger'],
      ['c-strong-attention', '--sf-color-attention'],
    ] as const) {
      const count = page.locator(`#${id}`)
      expect(await colourOf(count, 'background-color'), id).toEqual(
        await rgb(count, `var(${token})`),
      )
      expect(await wordsOnGround(count), id).toBeGreaterThanOrEqual(4.5)
    }
  })
}

test('gallery: the Tag card has live ones', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('#gallery-tag')
  await expect(card.locator('.sf-tag')).toHaveCount(2)
  await expect(card.locator('.sf-count')).toHaveText('3 new')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('tags and counts are all there, tinted and labelled', async ({
    page,
  }) => {
    await page.goto('/tag/')
    const tag = page.locator('#t-attention')
    expect(await style(tag, 'background-color')).not.toBe('rgba(0, 0, 0, 0)')
    await expect(page.locator('#react-count')).toHaveText('5 accounts')
    await expect(page.locator('#react-tag .sf-tag__dot')).toHaveCount(1)
  })
})

for (const forcedColors of ['none', 'active'] as const) {
  test(`R-128: the edge takes no room (forced colours ${forcedColors})`, async ({
    page,
  }, info) => {
    test.skip(
      forcedColors === 'active' && !info.project.name.includes('chromium'),
      'Playwright emulates forced colours only in Chromium.',
    )
    await page.emulateMedia({ forcedColors })
    await load(page)
    for (const id of [
      't-problem',
      't-outlined',
      't-dot',
      'react-tag',
      'c-attention',
      'c-wide',
      'c-strong',
    ]) {
      const sizes = await page.locator(`#${id}`).evaluate((el) => {
        const css = getComputedStyle(el)
        const px = (value: string) => parseFloat(value) || 0
        return {
          // offset* include a border, client* do not: equal when the edge adds nothing.
          border: [
            (el as HTMLElement).offsetWidth - el.clientWidth,
            (el as HTMLElement).offsetHeight - el.clientHeight,
          ],
          // Drawn inside the box: the outline ends at or before the outer edge.
          outside: px(css.outlineOffset) + px(css.outlineWidth),
        }
      })
      expect(sizes.border, id).toEqual([0, 0])
      expect(sizes.outside, id).toBeLessThanOrEqual(0)
    }
    // A one-digit count is exactly --sf-count-size, a tag its contents plus its padding.
    const one = page.locator('#c-strong')
    const size = await one.evaluate((el) => {
      const probe = document.createElement('i')
      probe.style.width = 'var(--sf-count-size)'
      probe.style.display = 'block'
      el.after(probe)
      const width = probe.getBoundingClientRect().width
      probe.remove()
      return width
    })
    expect((await box(one)).height).toBeCloseTo(size, 1)
    expect((await box(one)).width).toBeCloseTo(size, 1)
    const tag = page.locator('#t-problem')
    const inner = await tag.evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      const words = range.getBoundingClientRect()
      const css = getComputedStyle(el)
      return (
        words.width + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)
      )
    })
    expect((await box(tag)).width).toBeCloseTo(inner, 0)
  })
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-129: a tone's own pair of colours is used exactly (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
    const ground = 'light-dark(#dcfce7, #14532d)'
    const words = 'light-dark(#14532d, #dcfce7)'
    for (const id of ['t-paired', 'react-paired', 'c-paired']) {
      const tinted = page.locator(`#${id}`)
      expect(await colourOf(tinted, 'background-color'), id).toEqual(
        await rgb(tinted, ground),
      )
      expect(await colourOf(tinted, 'color'), id).toEqual(
        await rgb(tinted, words),
      )
    }
    // A strong count takes its own pair, not the tinted one.
    for (const id of ['c-paired-strong', 'react-paired-count']) {
      const strong = page.locator(`#${id}`)
      expect(await colourOf(strong, 'background-color'), id).toEqual(
        await rgb(strong, 'light-dark(#166534, #86efac)'),
      )
      expect(await colourOf(strong, 'color'), id).toEqual(
        await rgb(strong, 'light-dark(#ffffff, #052e16)'),
      )
    }
    // Outlined: no ground, the pair's words.
    const outlined = page.locator('#t-paired-outlined')
    await expect(outlined).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    expect(await colourOf(outlined, 'color')).toEqual(
      await rgb(outlined, words),
    )
    // Unset, a tone keeps its mix.
    const done = page.locator('#t-done')
    expect(await colourOf(done, 'background-color')).toEqual(
      await rgb(
        done,
        'color-mix(in srgb, var(--sf-color-success) var(--sf-tag-tint), var(--sf-color-surface))',
      ),
    )
  })
}
