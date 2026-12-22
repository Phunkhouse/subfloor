import { expect, test, type Locator, type Page } from '@playwright/test'
import { CENTRED, wordsOffIcon } from './ink'

// Form fields: requirements R-28 to R-34 in docs/SPEC.md (no-JS in no-js.spec.ts).

async function load(page: Page) {
  await page.goto('/form-fields/')
  // The React demo is hydrated and the menus have their behaviour.
  await page.waitForFunction(
    () =>
      !!document.querySelector('#react-caret-menu[data-state]') &&
      !!document.querySelector('#caret-menu[data-state]'),
  )
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

/** Whether this browser gets the styled open list, with any pointer (decision 0019). */
const styledList = (page: Page) =>
  page.evaluate(() => CSS.supports('appearance: base-select'))

const caretOf = (select: Locator) => select.locator('+ .sf-caret')

test('R-28: the label names the control; hint, error and own description describe it', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('#name')).toHaveAccessibleName('Name')
  await expect(page.locator('#name')).toHaveAccessibleDescription(
    'As on the invoice. Used on every document.',
  )
  await expect(page.locator('#name')).not.toHaveAttribute('aria-invalid')

  const invalid = page.locator('#invalid-select')
  await expect(invalid).toHaveAccessibleName('Invalid select')
  // The mark before the error is not read out where the browser supports that: the words are.
  await expect(invalid).toHaveAccessibleDescription(
    /^Needed for the price\. (! ?)?Choose a price group\.$/,
  )
  await expect(invalid).toHaveAttribute('aria-invalid', 'true')
})

test('R-28: an error that appears later is an alert and marks the control; it goes when fixed', async ({
  page,
}) => {
  await load(page)
  const size = page.locator('#react-size')
  const alert = page.locator('#react-size-error')
  await expect(alert).toHaveCount(0)
  await page.locator('#react-check').click()
  await expect(alert).toHaveRole('alert')
  await expect(alert).toHaveText('Choose a size.')
  await expect(size).toHaveAttribute('aria-invalid', 'true')
  await expect(size).toHaveAccessibleDescription(/Choose a size\.$/)
  // `ref` reached the <select> itself.
  await expect(size).toBeFocused()

  await size.selectOption('l')
  await expect(page.locator('#react-size-value')).toHaveText('l')
  await expect(alert).toHaveCount(0)
  await expect(size).not.toHaveAttribute('aria-invalid')
})

test('R-29: the closed select has the kit box and caret, not the browser arrow', async ({
  page,
}) => {
  await load(page)
  const select = page.locator('#group')
  expect(await style(select, 'appearance')).toBe(
    (await styledList(page)) ? 'base-select' : 'none',
  )
  const text = page.locator('#name')
  for (const property of [
    'border-top-color',
    'border-top-left-radius',
    'height',
  ])
    expect(await style(select, property), property).toBe(
      await style(text, property),
    )
  const box = (await select.boundingBox())!
  const caret = (await caretOf(select).boundingBox())!
  expect(caret.width).toBe(16)
  expect(
    Math.abs(box.x + box.width - 12 - 1 - (caret.x + caret.width)),
  ).toBeLessThan(2)
})

test('R-29: a long value never runs under the caret', async ({ page }) => {
  await load(page)
  const select = page.locator('#long-select')
  await select.scrollIntoViewIfNeeded()
  // The caret's own pixels must be the same with the long value shown and hidden. Hiding it
  // keeps the box's size: a shorter value would unwrap it where `base-select` applies, move the
  // caret by part of a pixel and change its edges.
  const under = async () => {
    const caret = (await caretOf(select).boundingBox())!
    return page.screenshot({ clip: caret })
  }
  const shown = await under()
  await select.evaluate((el) => (el.style.color = 'transparent'))
  const hidden = await under()
  expect(shown.equals(hidden)).toBe(true)
})

for (const last of [['select'], ['field', 'caret']]) {
  test(`the look of a select does not depend on load order (${last.join(', ')} last)`, async ({
    page,
  }) => {
    // Each component brings its own CSS (decision 0006), in an order the bundler picks. The
    // values are spelled out: the page's own order may already be the wrong one.
    await load(page)
    for (const name of last)
      await page.addStyleTag({
        path: `../../packages/core/dist/styles/${name}.css`,
      })
    const select = page.locator('#group')
    const token = (name: string) =>
      page.evaluate((property) => {
        const probe = document.createElement('div')
        probe.style.width = `var(${property})`
        probe.style.position = 'absolute'
        document.body.append(probe)
        const width = parseFloat(getComputedStyle(probe).width)
        probe.remove()
        return width
      }, name)
    const padding = await token('--sf-field-padding')
    const room =
      padding +
      (await token('--sf-caret-size')) +
      (await token('--sf-caret-gap'))
    expect(room).toBeGreaterThan(padding)
    expect(await style(select, 'padding-right')).toBe(`${room}px`)
    expect(await style(select, 'appearance')).toBe(
      (await styledList(page)) ? 'base-select' : 'none',
    )
    expect(await style(caretOf(select), 'margin-right')).toBe(`${padding}px`)
    expect(await style(caretOf(select), 'margin-left')).toBe('0px')
  })
}

test('R-30: the open list has the kit look where supported, also on phones, below when it fits', async ({
  page,
}, info) => {
  await load(page)
  const styled = await styledList(page)
  // Phones get it too where the engine supports it (decision 0019); Firefox does not.
  if (
    ['chromium', 'mobile-chromium', 'mobile-webkit'].includes(info.project.name)
  )
    expect(styled).toBe(true)
  if (info.project.name === 'firefox') expect(styled).toBe(false)
  test.skip(!styled, "the browser's own list here: nothing to style")

  const select = page.locator('#group')
  // More room above than below, and enough below: a list that picks the roomier side fails.
  await page.setViewportSize({ width: 700, height: 900 })
  await select.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().top - 540),
  )
  await select.click()
  const option = select.locator('option', { hasText: 'Shops' })
  await expect(option).toBeVisible()
  const box = (await select.boundingBox())!
  const first = (await option.boundingBox())!
  expect(box.y).toBeGreaterThan(450)
  expect(first.y).toBeGreaterThanOrEqual(box.y + box.height)
  expect(first.height).toBe(44)
  expect(
    await select.evaluate(
      (el) => getComputedStyle(el, '::picker(select)').borderTopLeftRadius,
    ),
  ).toBe('10px') // --sf-radius-control, as the playground sets it

  // A device that cannot hover does not highlight an option by hover (decision 0019).
  const hover = await page.evaluate(() => matchMedia('(hover: hover)').matches)
  const other = select.locator('option', { hasText: 'Public' })
  const plain = await style(other, 'background-color')
  await other.hover()
  const hovered = await style(other, 'background-color')
  if (hover) expect(hovered).not.toBe(plain)
  else expect(hovered).toBe(plain)

  // The hand over an option that can be picked, not over a disabled one.
  expect(await style(other, 'cursor')).toBe('pointer')
  expect(
    await style(
      select.locator('option', { hasText: 'Closed group' }),
      'cursor',
    ),
  ).toBe('default')

  await option.click()
  await expect(select).toHaveValue('shops')
})

test('R-31: the form submits, resets and validates the native controls', async ({
  page,
}) => {
  await load(page)
  const form = page.locator('#demo-form')
  const values = () =>
    form.evaluate((el) =>
      Object.fromEntries(new FormData(el as HTMLFormElement)),
    )
  expect(await values()).toEqual({
    name: '',
    group: 'restaurants',
    plan: 'free',
    message: 'Hello',
  })
  const valid = () =>
    form.evaluate((el) => (el as HTMLFormElement).checkValidity())
  expect(await valid()).toBe(false)

  await page.locator('#name').fill('Jana')
  await page.locator('#group').selectOption('public')
  await page.locator('#plan').selectOption('pro')
  expect(await valid()).toBe(true)
  expect(await values()).toMatchObject({
    name: 'Jana',
    group: 'public',
    plan: 'pro',
  })
  await expect(page.locator('#plan option[value="team"]')).toBeDisabled()
  await expect(page.locator('#group option[value="closed"]')).toBeDisabled()

  await page.locator('#reset').click()
  expect(await values()).toMatchObject({ name: '', group: 'restaurants' })
})

test('R-31: the keyboard changes the value', async ({ page }) => {
  await load(page)
  const select = page.locator('#group')
  await select.focus()
  // Typing the first letters works closed or open, in every engine; Enter confirms an open list.
  await page.keyboard.type('Pub')
  await page.keyboard.press('Enter')
  await expect(select).toHaveValue('public')
})

/** WCAG contrast of two `rgb()` colours. */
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

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-32: borders and text have enough contrast (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    for (const id of ['#name', '#group', '#message', '#invalid-select']) {
      const control = page.locator(id)
      const background = await style(control, 'background-color')
      expect(
        contrast(await style(control, 'border-top-color'), background),
        `${id} border`,
      ).toBeGreaterThanOrEqual(3)
    }
    const background = await style(page.locator('#group'), 'background-color')
    for (const id of ['#group-hint', '#invalid-select-error'])
      expect(
        contrast(await style(page.locator(id), 'color'), background),
        id,
      ).toBeGreaterThanOrEqual(4.5)
  })
}

test('R-32: focus, invalid and disabled are visible, an error not only by colour', async ({
  page,
}) => {
  await load(page)
  const name = page.locator('#name')
  await name.focus()
  expect(await style(name, 'outline-style')).toBe('solid')
  expect(await style(name, 'outline-width')).toBe('2px')

  expect(await style(page.locator('#invalid-select'), 'box-shadow')).toContain(
    'inset',
  )
  expect(
    await page
      .locator('#invalid-select-error')
      .evaluate((el) => getComputedStyle(el, '::before').content),
  ).toContain('!')
  for (const id of ['#disabled-select', '#disabled-text'])
    expect(await style(page.locator(id), 'border-top-style')).toBe('dashed')
  // A select shows the hand of the kit's other controls; a disabled one does not.
  expect(await style(page.locator('#group'), 'cursor')).toBe('pointer')
  expect(await style(page.locator('#disabled-select'), 'cursor')).toBe(
    'not-allowed',
  )
})

test('R-32: in forced colours the caret and the error border are still visible', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  const select = page.locator('#invalid-select')
  expect(await style(select, 'border-top-width')).toBe('3px')
  expect(
    contrast(
      await style(caretOf(select), 'background-color'),
      await style(select, 'background-color'),
    ),
  ).toBeGreaterThanOrEqual(3)
})

test('R-33: 44px tall, text of at least 16px, and nothing wider than a 320px screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  // Even when a project asks for smaller text.
  await page.addStyleTag({ content: ':root { --sf-field-font-size: 12px }' })
  for (const id of ['#name', '#group', '#message', '#long-select']) {
    const control = page.locator(id)
    expect((await control.boundingBox())!.height, id).toBeGreaterThanOrEqual(44)
    expect(parseFloat(await style(control, 'font-size')), id).toBe(16)
  }
  const overflowing = await page.evaluate(() =>
    [...document.querySelectorAll('.sf-field, .sf-field *')]
      .filter(
        (el) =>
          el.getBoundingClientRect().right >
          document.documentElement.clientWidth,
      )
      .filter((el) => !el.closest('option, optgroup'))
      .map((el) => el.id || el.className),
  )
  expect(overflowing).toEqual([])
})

test('R-201: with the font’s aspect, text under 16px has smaller letters, and the font size stays 16px', async ({
  page,
}) => {
  await load(page)
  await page.evaluate(() => document.fonts.ready)
  // The demo's own font: its x-height, as the page tells projects to measure it.
  const aspect = await page.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.cssText = 'position: absolute; font-size: 1000px; width: 1ex'
    document.body.append(probe)
    const width = probe.getBoundingClientRect().width
    probe.remove()
    return width / 1000
  })
  expect(aspect).toBeCloseTo(0.53, 2)

  /** How wide the control's font draws some words, and how wide a plain size would. */
  const letters = (control: Locator, size: string) =>
    control.evaluate((el, size) => {
      const own = getComputedStyle(el)
      const width = (fontSize: string, adjust: string) => {
        const span = document.createElement('span')
        span.textContent = 'Handgloves Hxg 0123456789'
        span.style.cssText = `position: absolute; white-space: nowrap; font-family: ${own.fontFamily}`
        span.style.fontSize = fontSize
        span.style.setProperty('font-size-adjust', adjust)
        document.body.append(span)
        const { width } = span.getBoundingClientRect()
        span.remove()
        return width
      }
      return {
        fontSize: own.fontSize,
        off:
          width(own.fontSize, own.getPropertyValue('font-size-adjust')) -
          width(size, 'none'),
      }
    }, size)

  const small = page.locator('#small-text')
  const controls = [
    small.locator('#small-name'),
    small.locator('#small-sort'),
    small.locator('#small-inline'),
    small.locator('.sf-select__label'),
  ]
  const heights = () =>
    Promise.all(
      ['#small-name', '#small-sort'].map(
        async (id) => (await page.locator(id).boundingBox())!.height,
      ),
    )
  // 13px and 0.875rem are drawn smaller; 18px is the font's own.
  for (const [token, size, fontSize] of [
    ['13px', '13px', '16px'],
    ['0.875rem', '14px', '16px'],
    ['16px', '16px', '16px'],
    ['18px', '18px', '18px'],
  ] as const) {
    await small.evaluate(
      (el, token) => el.style.setProperty('--sf-field-font-size', token),
      token,
    )
    for (const control of controls) {
      const drawn = await letters(control, size)
      expect(drawn.fontSize, token).toBe(fontSize)
      expect(Math.abs(drawn.off), token).toBeLessThan(0.5)
    }
    // The box is no smaller for it (a larger font makes it taller, as ever).
    if (fontSize === '16px') expect(await heights(), token).toEqual([44, 44])
  }

  // Without the aspect, as before: 16px letters.
  await small.evaluate((el) => {
    el.style.setProperty('--sf-field-font-size', '14px')
    el.style.setProperty('--sf-field-font-aspect', 'none')
  })
  for (const control of controls) {
    expect(await style(control, 'font-size-adjust')).toBe('none')
    expect(Math.abs((await letters(control, '16px')).off)).toBeLessThan(0.01)
  }
  expect(await style(page.locator('#name'), 'font-size-adjust')).toBe('none')
})

test('R-201: the open list has the smaller letters too', async ({ page }) => {
  await load(page)
  test.skip(!(await styledList(page)), "the browser's own list here")
  const select = page.locator('#small-sort')
  await select.scrollIntoViewIfNeeded()
  await select.click()
  const option = select.locator('> option').nth(1)
  await expect(option).toBeVisible()
  expect(await style(option, 'font-size-adjust')).toBe(
    await style(select, 'font-size-adjust'),
  )
  expect(await style(option, 'font-size-adjust')).not.toBe('none')
  expect((await option.boundingBox())!.height).toBe(44)
})

for (const id of [
  'caret-menu',
  'caret-popover',
  'react-caret-menu',
  'react-caret-popover',
]) {
  test(`R-34: the caret of ${id}'s button turns while it is open`, async ({
    page,
  }) => {
    await load(page)
    const button = page.locator(`#${id}-trigger`)
    const caret = button.locator('> .sf-caret')
    await expect(caret).toHaveAttribute('aria-hidden', 'true')
    await expect(caret).toHaveCSS('rotate', 'none')
    await button.click()
    await expect(page.locator(`#${id}`)).toHaveAttribute('data-state', 'open')
    await expect(caret).toHaveCSS('rotate', '180deg')
    await page.keyboard.press('Escape')
    await expect(caret).toHaveCSS('rotate', 'none')
  })
}

test('R-34: the caret is opt-in on buttons, and still under reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  await expect(page.locator('#plain-menu-trigger .sf-caret')).toHaveCount(0)
  expect(
    await style(
      page.locator('#caret-menu-trigger .sf-caret'),
      'transition-duration',
    ),
  ).toBe('0s')
})

test('R-34: the caret of a select turns while its list is open', async ({
  page,
}) => {
  await load(page)
  test.skip(
    !(await styledList(page)),
    "the browser's own list cannot be opened and read by a test",
  )
  const select = page.locator('#group')
  await expect(caretOf(select)).toHaveCSS('rotate', 'none')
  await select.click()
  await expect(caretOf(select)).toHaveCSS('rotate', '180deg')
  await page.keyboard.press('Escape')
  await expect(caretOf(select)).toHaveCSS('rotate', 'none')
})

// The closed box as it is seen: WebKit may keep a copy of every option there and show one.
const SHOWN = { useInnerText: true }

test('R-191: pictures line up the words of every option, and screen readers skip them', async ({
  page,
}) => {
  await load(page)
  const select = page.locator('#picture-select')
  // The words alone, for the name and the value, in every browser.
  await expect(select).toHaveAccessibleName('Project')
  await expect(select).toHaveValue('systerna')
  expect(
    await select.evaluate((el: HTMLSelectElement) =>
      [...el.options].map((option) => option.text),
    ),
  ).toEqual(['All projects', 'Systerna', 'Santana', 'Subfloor'])
  for (const mark of await select.locator('.sf-select__mark').all())
    await expect(mark).toHaveAttribute('aria-hidden', 'true')
  test.skip(
    !(await styledList(page)),
    "the browser's own list here: words only",
  )

  await select.click()
  await expect(select.locator('> option').first()).toBeVisible()
  const starts = await select.evaluate((el: HTMLSelectElement) =>
    [...el.options].map((option) => {
      const range = document.createRange()
      range.selectNodeContents(option.querySelector('.sf-select__words')!)
      const mark = option.querySelector('.sf-select__mark')!
      const box = mark.getBoundingClientRect()
      return {
        words: range.getBoundingClientRect().left,
        mark: box.left,
        width: box.width,
      }
    }),
  )
  for (const start of starts) {
    expect(Math.abs(start.words - starts[0]!.words)).toBeLessThan(0.5)
    expect(start.width).toBe(16)
    expect(start.words).toBeGreaterThan(start.mark + 16)
  }
  const image = select.locator('> option[value="subfloor"] img')
  expect((await image.boundingBox())!.width).toBe(16)
})

for (const id of ['picture-select', 'react-picture'])
  test(`R-192: the closed box shows the chosen option's picture beside its words (#${id})`, async ({
    page,
  }) => {
    await load(page)
    const select = page.locator(`#${id}`)
    const shown = select.locator('selectedcontent')
    const react = id === 'react-picture'
    if (!(await styledList(page))) {
      // Words only, and choosing works as ever.
      await select.selectOption('all')
      await expect(select).toHaveValue('all')
      return
    }
    await expect(shown).toHaveText(react ? 'Work (3)' : 'Systerna', SHOWN)
    const dot = shown.locator('.sf-select__dot').filter({ visible: true })
    await expect(dot).toBeVisible()
    expect(await style(dot, 'background-color')).toBe(
      react ? 'rgb(21, 128, 61)' : 'rgb(37, 99, 235)',
    )
    const mark = (await shown
      .locator('.sf-select__mark')
      .filter({ visible: true })
      .boundingBox())!
    const box = (await select.boundingBox())!
    expect(
      Math.abs(mark.y + mark.height / 2 - (box.y + box.height / 2)),
    ).toBeLessThan(1)
    expect(box.height).toBe(
      (await page.locator('#group').boundingBox())!.height,
    )

    await select.selectOption(react ? 'home' : 'subfloor')
    await expect(shown).toHaveText(react ? 'Home' : 'Subfloor', SHOWN)
    await expect(
      shown.locator(react ? 'svg' : 'img').filter({ visible: true }),
    ).toHaveCount(1)

    // An option without a picture leaves no gap in the closed box.
    await select.selectOption('all')
    await expect(shown).toHaveText(
      react ? 'All accounts' : 'All projects',
      SHOWN,
    )
    await expect(
      shown.locator('.sf-select__mark').filter({ visible: true }),
    ).toHaveCount(0)
  })

test('R-192: React shows new words of the chosen option in the closed box', async ({
  page,
}) => {
  await load(page)
  const select = page.locator('#react-picture')
  await page.locator('#react-picture-more').click()
  await expect(select.locator('> option[value="work"]')).toHaveText('Work (4)')
  if (await styledList(page))
    await expect(select.locator('selectedcontent')).toHaveText(
      'Work (4)',
      SHOWN,
    )
})

const boxOf = (page: Page, id: string) =>
  page.locator('.sf-select', { has: page.locator(`#${id}`) })

/** The changed look: the dot's own box, and the value's colour. */
const changedLook = (page: Page, id: string) =>
  boxOf(page, id).evaluate((el) => {
    const dot = getComputedStyle(el, '::after')
    const probe = document.createElement('span')
    probe.style.color = 'var(--sf-select-changed-color)'
    el.append(probe)
    const accent = getComputedStyle(probe).color
    probe.remove()
    const value = getComputedStyle(el.querySelector('select')!).color
    return { dot: dot.content !== 'none', accent: value === accent }
  })

for (const id of ['filter-project', 'react-filter'])
  test(`R-193: the label is inside the box, before the value, and names the select (#${id})`, async ({
    page,
  }) => {
    await load(page)
    const select = page.locator(`#${id}`)
    const box = boxOf(page, id)
    const name = id === 'react-filter' ? 'Account' : 'Project'
    await expect(select).toHaveAccessibleName(name)
    const label = box.locator('label')
    await expect(label).toBeVisible()
    await expect(page.locator(`label[for="${id}"]`)).toHaveCount(1)

    const outer = (await box.boundingBox())!
    const words = (await label.boundingBox())!
    const inner = (await select.boundingBox())!
    // One box, no taller than any other field's; the value starts where the label ends.
    expect(outer.height).toBe(
      (await page.locator('#group').boundingBox())!.height,
    )
    expect(words.x).toBeGreaterThanOrEqual(outer.x)
    expect(Math.abs(words.x + words.width - inner.x)).toBeLessThan(1)
    expect(
      Math.abs(inner.x + inner.width - (outer.x + outer.width)),
    ).toBeLessThan(2)
    expect(await style(select, 'border-top-width')).toBe('0px')
    expect(await style(box, 'border-top-color')).toBe(
      await style(page.locator('#group'), 'border-top-color'),
    )
    expect(
      Math.abs(words.y + words.height / 2 - (inner.y + inner.height / 2)),
    ).toBeLessThan(1)
  })

test('R-193: pressing the label opens the list under the whole box, or moves focus to the select', async ({
  page,
}) => {
  await load(page)
  const select = page.locator('#filter-project')
  const box = boxOf(page, 'filter-project')
  await box.scrollIntoViewIfNeeded()
  const outer = (await box.boundingBox())!
  // At the place, not on the label: the select's own part lies over it.
  await page.mouse.click(outer.x + 20, outer.y + outer.height / 2)
  if (!(await styledList(page))) {
    await expect(select).toBeFocused()
    return
  }
  // Opening moves focus on to an option.
  const option = select.locator('> option').first()
  await expect(option).toBeVisible()
  const first = (await option.boundingBox())!
  expect(first.x - outer.x).toBeGreaterThanOrEqual(0)
  expect(first.x - outer.x).toBeLessThan(12)
  expect(first.width).toBeGreaterThan(outer.width - 24)
})

test('R-193: the box around both shows focus and an error', async ({
  page,
}) => {
  await load(page)
  await page.locator('#filter-project').focus()
  await page.keyboard.press('Shift')
  const box = boxOf(page, 'filter-project')
  expect(await style(box, 'outline-style')).toBe('solid')
  expect(await style(page.locator('#filter-project'), 'outline-style')).toBe(
    'none',
  )
  await expect(page.locator('#react-filter-error')).toHaveAttribute(
    'aria-invalid',
    'true',
  )
  expect(
    await style(boxOf(page, 'react-filter-error'), 'border-top-color'),
  ).toBe(await style(page.locator('#invalid-select'), 'border-top-color'))
  expect(await style(boxOf(page, 'filter-off'), 'border-top-style')).toBe(
    'dashed',
  )
})

test('R-194: a value changed from its default has the accent colour and a dot, and a reset clears both', async ({
  page,
}) => {
  await load(page)
  const off = { dot: false, accent: false }
  const on = { dot: true, accent: true }
  expect(await changedLook(page, 'filter-project')).toEqual(off)
  // Loaded with another value, by an option of your own, and with the label above.
  expect(await changedLook(page, 'filter-sort')).toEqual(on)
  expect(await changedLook(page, 'filter-above')).toEqual(on)
  // Without a default there is nothing to compare with.
  expect(await changedLook(page, 'filter-off')).toEqual(off)
  expect(await changedLook(page, 'group')).toEqual(off)

  const before = (await page.locator('#filter-project').boundingBox())!
  await page.locator('#filter-project').selectOption('santana')
  await expect.poll(() => changedLook(page, 'filter-project')).toEqual(on)
  expect(await page.locator('#filter-project').boundingBox()).toEqual(before)
  await page.locator('#filters-reset').click()
  await expect.poll(() => changedLook(page, 'filter-project')).toEqual(off)

  await page.locator('#react-filter').selectOption('home')
  await expect.poll(() => changedLook(page, 'react-filter')).toEqual(on)
  await page.locator('#react-filter-clear').click()
  await expect.poll(() => changedLook(page, 'react-filter')).toEqual(off)
})

test('R-192: an uncontrolled React select keeps showing the chosen option', async ({
  page,
}) => {
  await load(page)
  test.skip(
    !(await styledList(page)),
    "the browser's own list here: words only",
  )
  const select = page.locator('#react-filter-own')
  const shown = select.locator('selectedcontent')
  // React does not render again on these, so the browser alone keeps the closed box right.
  for (const [value, words] of [
    ['work', 'Work'],
    ['home', 'Home'],
    ['all', 'All accounts'],
  ]) {
    await select.selectOption(value!)
    await expect(shown).toHaveText(words!, SHOWN)
  }
})

test('R-195: the open list indents nothing: its words line up with the closed box, and the chosen one is bold, with no check mark', async ({
  page,
}) => {
  await load(page)
  test.skip(!(await styledList(page)), "the browser's own list here")
  // With pictures, and without.
  for (const id of ['picture-select', 'filter-above', 'react-size']) {
    const select = page.locator(`#${id}`)
    await select.scrollIntoViewIfNeeded()
    await select.click()
    await expect(select.locator('> option').first()).toBeVisible()
    const at = await select.evaluate((element: HTMLSelectElement) => {
      /** Where the element's own drawn words start. */
      const words = (from: Element) => {
        const walker = document.createTreeWalker(from, NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) {
          const range = document.createRange()
          range.selectNodeContents(walker.currentNode)
          const box = range.getBoundingClientRect()
          if (walker.currentNode.textContent!.trim() && box.width)
            return box.left
        }
        return NaN
      }
      const shown = element.querySelector('selectedcontent')
      const style = getComputedStyle(element)
      const chosen = element.selectedOptions[0]!
      const mark = getComputedStyle(chosen, '::checkmark')
      return {
        box: shown
          ? words(shown)
          : element.getBoundingClientRect().left +
            parseFloat(style.borderLeftWidth) +
            parseFloat(style.paddingLeft),
        options: [...element.options].map(words),
        mark: mark.display,
        weights: [...element.options].map((option) => ({
          chosen: option === chosen,
          weight: Number(getComputedStyle(option).fontWeight),
        })),
      }
    })
    for (const option of at.options)
      expect(Math.abs(option - at.box), id).toBeLessThan(0.6)
    expect(at.mark).toBe('none')
    for (const { chosen, weight } of at.weights)
      expect(weight >= 600, id).toBe(chosen)
    await page.keyboard.press('Escape')
  }
})

for (const inline of [false, true]) {
  test(`R-199: long names wrap in the open list, which stays on the screen (${inline ? 'label inside' : 'label above'})`, async ({
    page,
  }) => {
    await load(page)
    test.skip(!(await styledList(page)), "the browser's own list here")
    // A field of its own, so its box can be put anywhere, as a project's layout may.
    await page.evaluate((inline) => {
      const name = 'Regional office for northern Moravia, on the second floor'
      const label =
        '<label class="sf-select__label" for="long-names">In</label>'
      document.body.innerHTML = `<div id="place" style="position: absolute; top: 16px">
        <div class="sf-select" ${inline ? 'data-inline-label' : ''}>${inline ? label : ''}
          <select id="long-names" aria-label="In" class="sf-field__control sf-select__control">
            <option>All</option>
            <option><span class="sf-select__mark"></span><span class="sf-select__words">${name}</span></option>
            <option>${name}</option>
            <option>${'x'.repeat(60)}</option>
            <optgroup label="${name}"><option>${name}</option></optgroup>
          </select><span class="sf-caret"></span>
        </div></div>`
    }, inline)
    const select = page.locator('#long-names')
    const open = async (width: number, left: number, box: number) => {
      await page.setViewportSize({ width, height: 700 })
      await page.locator('#place').evaluate(
        (el, at) => {
          el.style.left = `${at.left}px`
          el.style.width = `${at.box}px`
        },
        { left, box },
      )
      await select.click()
      await expect(select.locator('> option').first()).toBeVisible()
      const rows = await select.evaluate((el) =>
        [
          ...el.querySelectorAll(':scope > option, optgroup, optgroup option'),
        ].map((row) => {
          const { left, right, height } = row.getBoundingClientRect()
          // The words themselves too: they may run out of their row.
          const range = document.createRange()
          range.selectNodeContents(row)
          const words = range.getBoundingClientRect()
          return {
            left: Math.min(left, words.left || left),
            right: Math.max(right, words.right || right),
            width: right - left,
            height,
          }
        }),
      )
      await page.keyboard.press('Escape')
      await expect(select.locator('> option').first()).toBeHidden()
      return rows
    }

    for (const dir of ['ltr', 'rtl']) {
      await page.evaluate((dir) => (document.documentElement.dir = dir), dir)
      for (const width of [320, 390])
        // Across the screen, and a narrow box at the left, in the middle and at the right.
        for (const [left, box] of [
          [16, width - 32],
          [16, 120],
          [(width - 120) / 2, 120],
          [width - 136, 120],
        ] as const) {
          const at = `${dir}, ${width}px, box of ${box}px at ${left}px`
          const rows = await open(width, left, box)
          expect(rows).toHaveLength(6)
          for (const row of rows) {
            expect(row.left, at).toBeGreaterThanOrEqual(0)
            expect(row.right, at).toBeLessThanOrEqual(width)
            // Not squeezed into the room beside the box.
            expect(row.width, at).toBeGreaterThan(240)
          }
          // The long word is on more than one line.
          expect(rows[3]!.height, at).toBeGreaterThan(rows[0]!.height)
        }
    }

    // On a wide screen: at most 22rem, the project's own limit, or as wide as the closed box.
    await page.evaluate(() => (document.documentElement.dir = 'ltr'))
    const widest = async (box: number) =>
      Math.max(...(await open(1200, 16, box)).map((row) => row.width))
    expect(await widest(200)).toBeLessThanOrEqual(352)
    expect(await widest(600)).toBeGreaterThan(560)
    await page.evaluate(() =>
      document.documentElement.style.setProperty(
        '--sf-select-list-max-width',
        '28rem',
      ),
    )
    const own = await widest(200)
    expect(own).toBeGreaterThan(352)
    expect(own).toBeLessThanOrEqual(448)
  })
}

test("R-197: a Select's words are centred on their picture, in the list and the closed box", async ({
  page,
}) => {
  await load(page)
  test.skip(!(await styledList(page)), "the browser's own list: no pictures")
  const select = page.locator('#picture-slot')
  await select.scrollIntoViewIfNeeded()
  await select.click()
  // Neither chosen nor focused: a plain row.
  const option = select.locator('> option').nth(1)
  await expect(option).toBeVisible()
  await page.mouse.move(0, 0)
  expect(
    Math.abs(await wordsOffIcon(option, '.sf-select__words', 'svg')),
  ).toBeLessThan(CENTRED)
  await page.keyboard.press('Escape')
  await expect(option).toBeHidden()

  // The copy in the closed box, also where the browser keeps one of every option.
  const shown = select.locator('selectedcontent')
  const own = (await shown.locator('> option').count())
    ? 'option:checked > '
    : ''
  expect(
    Math.abs(
      await wordsOffIcon(shown, `${own}.sf-select__words`, `${own}* > svg`),
    ),
  ).toBeLessThan(CENTRED)

  // The kit's components add the element themselves.
  for (const id of ['picture-select', 'react-picture'])
    await expect(
      page.locator(`#${id} > option > .sf-select__words`).first(),
    ).toBeAttached()
})
