import { expect, test, type Page } from '@playwright/test'

// One size for a project's buttons and fields, by tokens: requirement R-222 in docs/SPEC.md.

async function load(page: Page, path: string) {
  await page.goto(path)
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
}

/** Sets tokens on the page's root, as a project does. */
async function setTokens(page: Page, tokens: Record<string, string>) {
  await page.evaluate((tokens) => {
    for (const [name, value] of Object.entries(tokens))
      document.documentElement.style.setProperty(name, value)
  }, tokens)
}

const height = async (page: Page, selector: string) =>
  (await page.locator(selector).boundingBox())!.height

test('R-222: buttons take the height and text size of the tokens', async ({
  page,
}) => {
  await load(page, '/button/')
  for (const id of ['#size-secondary', '#size-link']) {
    expect(await height(page, id)).toBeCloseTo(60, 1)
    await expect(page.locator(id)).toHaveCSS('font-size', '20px')
    // The words stay in the middle.
    const off = await page.locator(id).evaluate((button) => {
      const box = button.getBoundingClientRect()
      const words = button
        .querySelector('.sf-button__label')!
        .getBoundingClientRect()
      return box.top + box.bottom - words.top - words.bottom
    })
    expect(Math.abs(off)).toBeLessThanOrEqual(1)
  }
  const icon = (await page.locator('#size-icon').boundingBox())!
  expect(icon.width).toBeCloseTo(60, 1)
  expect(icon.height).toBeCloseTo(60, 1)
  await expect(page.locator('#size-icon svg')).toHaveCSS('width', '24px')

  // A text button keeps the size of the text around it.
  const around = await page
    .locator('#own-size')
    .evaluate((el) => getComputedStyle(el).fontSize)
  await expect(page.locator('#size-text')).toHaveCSS('font-size', around)
  expect(await height(page, '#size-text')).toBeLessThan(44)
})

test('R-222: heights are never under a touch target, also one set on a part of the page', async ({
  page,
}) => {
  await load(page, '/button/')
  const own = (name: string, value: string) =>
    page
      .locator('.own-size')
      .evaluate(
        (el, [name, value]) =>
          (el as HTMLElement).style.setProperty(name!, value!),
        [name, value],
      )
  await own('--sf-button-height', '20px')
  expect(await height(page, '#size-secondary')).toBeCloseTo(44, 1)
  await own('--sf-touch-target', '48px')
  expect(await height(page, '#size-secondary')).toBeCloseTo(48, 1)
  expect((await page.locator('#size-icon').boundingBox())!.width).toBeCloseTo(
    48,
    1,
  )

  await load(page, '/form-fields/')
  await page
    .locator('#own-size')
    .evaluate((el) => el.style.setProperty('--sf-field-height', '20px'))
  expect(await height(page, '#size-name')).toBeCloseTo(44, 1)
  expect(
    await height(page, '#own-size .sf-select[data-inline-label]'),
  ).toBeCloseTo(44, 1)
})

test('R-222: unset, buttons, fields and labels are as before', async ({
  page,
}) => {
  await load(page, '/button/')
  expect(await height(page, '#secondary')).toBeCloseTo(44, 1)
  const [size, around] = await page
    .locator('#secondary')
    .evaluate((el) => [
      getComputedStyle(el).fontSize,
      getComputedStyle(el.parentElement!).fontSize,
    ])
  expect(size).toBe(around)

  await load(page, '/form-fields/')
  expect(await height(page, '#name')).toBeCloseTo(44, 1)
  // Every size and line height gives the whole line it gave before (R-198), also from a half pixel.
  const labels = await page.evaluate(() =>
    [14, 15, 16, 17, 18].flatMap((size) =>
      [1.4, 1.5, 1.55, 1.7].map((line) => {
        const box = document.createElement('div')
        box.style.cssText = `font-size: ${size}px; line-height: ${line}; color: rgb(1, 2, 3)`
        box.innerHTML =
          '<p class="sf-field__label" style="margin: 0">Words</p>' +
          '<p style="margin: 0; line-height: var(--sf-line-height-whole)">Words</p>'
        document.body.append(box)
        const [label, plain] = box.children
        const { fontSize, fontWeight, color } = getComputedStyle(label!)
        const found = {
          at: `${size}px, ${line}`,
          height: label!.getBoundingClientRect().height,
          was: plain!.getBoundingClientRect().height,
          look: [fontSize, fontWeight, color],
          before: [`${size}px`, '600', 'rgb(1, 2, 3)'],
        }
        box.remove()
        return found
      }),
    ),
  )
  for (const label of labels) {
    expect(
      Math.abs(label.height - label.was),
      JSON.stringify(label),
    ).toBeLessThan(0.05)
    expect(label.look).toEqual(label.before)
  }
})

test('R-222: every kind of field takes the height', async ({ page }) => {
  await load(page, '/form-fields/')
  for (const id of ['#size-name', '#size-search', '#size-sort'])
    expect(await height(page, id), id).toBeCloseTo(60, 1)
  expect(
    await height(page, '#own-size .sf-select[data-inline-label]'),
  ).toBeCloseTo(60, 1)
  expect(await height(page, '#size-note')).toBeGreaterThan(60)

  for (const path of ['/number-field/', '/date-field/', '/time-field/']) {
    await load(page, path)
    await setTokens(page, { '--sf-field-height': '60px' })
    const found = await page.evaluate(() =>
      [...document.querySelectorAll('.sf-field__control')]
        .filter((el) => el.checkVisibility() && el.clientHeight > 0)
        .map((el) => {
          const box = el.getBoundingClientRect()
          // Its own buttons keep their size, in the middle of the field.
          const buttons = [
            ...el.parentElement!.querySelectorAll(
              ':scope > :is(.sf-number__button, .sf-date__button, .sf-time__button)',
            ),
          ].map((button) => button.getBoundingClientRect())
          return {
            id: el.id,
            height: box.height,
            buttons: buttons
              .filter((button) => button.height)
              .map((button) => ({
                height: button.height,
                off: button.top + button.bottom - box.top - box.bottom,
              })),
          }
        }),
    )
    expect(found.length, path).toBeGreaterThan(2)
    expect(found.some(({ buttons }) => buttons.length > 0)).toBe(true)
    for (const field of found) {
      const about = `${path} ${JSON.stringify(field)}`
      expect(field.height, about).toBeCloseTo(60, 1)
      for (const button of field.buttons) {
        // One demo sets its own size beside the number (R-223).
        const size = field.id === 'beside-own' ? 30 : 44
        expect(button.height, about).toBeCloseTo(size, 1)
        expect(Math.abs(button.off), about).toBeLessThanOrEqual(1)
      }
    }
  }
})

test('R-222: labels take their size, weight and colour, and nothing else does', async ({
  page,
}) => {
  await load(page, '/form-fields/')
  await setTokens(page, {
    '--sf-field-label-font-size': '22px',
    '--sf-field-label-weight': '400',
    '--sf-field-label-color': 'rgb(1, 2, 3)',
  })
  // An Astro field, and React's own.
  const labels = page.locator(
    '#demo-form .sf-field__label, astro-island .sf-field__label',
  )
  expect(
    await page.locator('astro-island .sf-field__label').count(),
  ).toBeGreaterThan(0)
  const looks = await labels.evaluateAll((all) =>
    all.map((el) => {
      const { fontSize, fontWeight, color, lineHeight } = getComputedStyle(el)
      const around = getComputedStyle(el.parentElement!)
      return {
        look: [fontSize, fontWeight, color],
        line: parseFloat(lineHeight),
        // The proportion of the line height around it, not its pixels.
        want:
          (22 * parseFloat(around.lineHeight)) / parseFloat(around.fontSize),
      }
    }),
  )
  for (const { look, line, want } of looks) {
    expect(look).toEqual(['22px', '400', 'rgb(1, 2, 3)'])
    expect(Math.abs(line - want)).toBeLessThan(0.55)
  }

  await load(page, '/choices/')
  await setTokens(page, { '--sf-field-label-color': 'rgb(1, 2, 3)' })
  await expect(page.locator('.sf-choice-group__label').first()).not.toHaveCSS(
    'color',
    'rgb(1, 2, 3)',
  )
})
