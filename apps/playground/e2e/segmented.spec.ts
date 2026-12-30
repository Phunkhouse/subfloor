import { expect, test, type Locator, type Page } from '@playwright/test'

// Segmented and SegmentedLinks: requirements R-35 to R-40, R-48, R-109, R-131, R-150 to R-156, R-160 and R-181 in docs/SPEC.md (no-JS in no-js.spec.ts,
// next/link in apps/next-fixture).

async function load(page: Page) {
  await page.goto('/segmented/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

const row = (page: Page, id: string) =>
  page.locator(`#${id} > .sf-segmented__row`)
const input = (page: Page, id: string, value: string) =>
  page.locator(`#${id} input[value="${value}"]`)
/** The visible choice around a radio button. */
const choice = (page: Page, id: string, value: string) =>
  page.locator(`#${id} label:has(input[value="${value}"])`)

const scroll = (page: Page, id: string) =>
  row(page, id).evaluate((el) => ({
    left: Math.abs(el.scrollLeft),
    max: el.scrollWidth - el.clientWidth,
  }))

/** Whether `item` is whole inside its row. */
const inView = (item: Locator) =>
  item.evaluate((el) => {
    const outer = el.closest('.sf-segmented__row')!.getBoundingClientRect()
    const inner = el.getBoundingClientRect()
    return inner.left >= outer.left - 1 && inner.right <= outer.right + 1
  })

test('R-35: Segmented is a named group of native radio buttons', async ({
  page,
}) => {
  await load(page)
  for (const name of ['Period', 'Group by']) {
    const group = page.getByRole('radiogroup', { name, exact: true })
    await expect(group).toHaveCount(1)
    expect(await group.getByRole('radio').count()).toBeGreaterThan(1)
  }
  await expect(
    page
      .getByRole('radiogroup', { name: 'Period' })
      .getByRole('radio', { name: '30 days' }),
  ).toBeChecked()
})

test('R-35: links between pages are a nav, views of one page a group', async ({
  page,
}) => {
  await load(page)
  const pages = page.getByRole('navigation', {
    name: 'Demo pages',
    exact: true,
  })
  await expect(pages.getByRole('link', { name: 'Segmented' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(
    pages.getByRole('link', { name: 'Form fields' }),
  ).not.toHaveAttribute('aria-current')
  for (const name of ['Order', 'View']) {
    const views = page.getByRole('group', { name, exact: true })
    await expect(views.locator('[aria-current="true"]')).toHaveCount(1)
  }
})

test('R-36: the arrow keys choose and never reach a disabled choice', async ({
  page,
}, info) => {
  await load(page)
  await input(page, 'period', '30').focus()
  await page.keyboard.press('ArrowRight')
  await expect(input(page, 'period', '90')).toBeChecked()
  await expect(input(page, 'period', '90')).toBeFocused()
  // "All time" is disabled. Past the end, Chromium and Firefox wrap; WebKit stays, as with any
  // radio buttons.
  await page.keyboard.press('ArrowRight')
  await expect(
    input(page, 'period', info.project.name.includes('webkit') ? '90' : '7'),
  ).toBeChecked()
})

test('R-36: the group is one Tab stop, and so is nothing around it', async ({
  page,
}, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "WebKit's Tab does not reach radio buttons here",
  )
  await load(page)
  // A row that scrolls: a browser may make the scroll container itself a stop.
  await input(page, 'days', 'Sat').focus()
  await page.keyboard.press('Tab')
  await expect(input(page, 'first-day', 'Mon')).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(input(page, 'days', 'Sat')).toBeFocused()
})

test('R-36: all of a choice can be pressed; a disabled one cannot', async ({
  page,
}) => {
  await load(page)
  const seven = choice(page, 'period', '7')
  const box = (await seven.boundingBox())!
  // Near its corner, away from the words.
  await seven.click({ position: { x: box.width - 5, y: box.height - 5 } })
  await expect(input(page, 'period', '7')).toBeChecked()
  await choice(page, 'period', 'all').click({ force: true })
  await expect(input(page, 'period', '7')).toBeChecked()
  for (const value of ['a', 'b'])
    await expect(input(page, 'disabled', value)).toBeDisabled()
})

test('R-36: the form gets the value, and a reset brings the first one back', async ({
  page,
}) => {
  await load(page)
  const value = () =>
    page
      .locator('#demo-form')
      .evaluate((el) => new FormData(el as HTMLFormElement).get('period'))
  expect(await value()).toBe('30')
  await choice(page, 'period', '90').click()
  expect(await value()).toBe('90')
  await page.locator('#reset').click()
  expect(await value()).toBe('30')
})

test('R-36: React reports each change once and follows its value', async ({
  page,
}) => {
  await load(page)
  await choice(page, 'react-group', 'service').click()
  await expect(page.locator('#react-group-value')).toHaveText('service')
  await expect(page.locator('#react-group-calls')).toHaveText('1')
  // The choice already made: nothing to report.
  await choice(page, 'react-group', 'service').click()
  await expect(page.locator('#react-group-calls')).toHaveText('1')
  await page.locator('#react-group-reset').click()
  await expect(input(page, 'react-group', 'account')).toBeChecked()
  await expect(page.locator('#react-group-calls')).toHaveText('1')
})

test('R-36: a choice made before React hydrates is kept and reported once', async ({
  page,
}) => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  await page.route(/ReactSegmentedDemo.*\.js/, async (route) => {
    await gate
    await route.continue()
  })
  await page.goto('/segmented/', { waitUntil: 'commit' })
  await expect(page.locator('#react-days')).toBeAttached()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(1)
  // In the page itself: a Playwright click can wait for the held-back script.
  for (const [id, value] of [
    ['react-group', 'service'],
    ['react-held', 'b'],
    ['react-density', 'compact'],
  ] as const)
    await input(page, id, value).evaluate((el: HTMLInputElement) => el.click())
  release()

  // Controlled: the parent hears of it and follows.
  await expect(page.locator('#react-group-value')).toHaveText('service')
  await expect(page.locator('#react-group-calls')).toHaveText('1')
  await expect(input(page, 'react-group', 'service')).toBeChecked()
  // Uncontrolled: reported too.
  await expect(page.locator('#react-density-log')).toHaveText('compact')
  await expect(input(page, 'react-density', 'compact')).toBeChecked()
  // A parent that keeps its value gets it back, as after any change.
  await expect(page.locator('#react-held-log')).toHaveText('b')
  await expect(input(page, 'react-held', 'a')).toBeChecked()

  await choice(page, 'react-held', 'b').click()
  await expect(page.locator('#react-held-log')).toHaveText('b, b')
  await expect(input(page, 'react-held', 'a')).toBeChecked()
})

test('R-36: in React, only a choice with a name is part of the form', async ({
  page,
}) => {
  await load(page)
  await choice(page, 'react-unnamed', 'b').click()
  // Still one group: the first choice is off.
  await expect(input(page, 'react-unnamed', 'a')).not.toBeChecked()
  await choice(page, 'react-named', 'expense').click()
  await page.locator('#react-submit').click()
  await expect(page.locator('#react-sent')).toHaveText('[["kind","expense"]]')
  await page.locator('#react-reset').click()
  await expect(input(page, 'react-named', 'income')).toBeChecked()
})

test("R-36: renderLink's links work with a client-side router", async ({
  page,
}) => {
  await load(page)
  const views = page.locator('#react-views')
  await views.getByRole('link', { name: 'Board' }).click()
  await expect(page).toHaveURL(/\?react=board$/)
  await expect(views.getByRole('link', { name: 'Board' })).toHaveAttribute(
    'aria-current',
    'true',
  )
  await expect(views.getByRole('link', { name: 'List' })).not.toHaveAttribute(
    'aria-current',
  )
})

/** WCAG contrast of two opaque `rgb()` colours. */
function contrast(a: number[], b: number[]): number {
  const luminance = (colour: number[]) => {
    const [r, g, bl] = colour.map((part) => {
      const c = part / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}
const parse = (colour: string) => colour.match(/[\d.]+/g)!.map(Number)
/** `over` painted on the opaque `under`. */
function blend(over: string, under: number[]): number[] {
  const [r, g, b, alpha = 1] = parse(over)
  return [r!, g!, b!].map((c, i) => c * alpha + under[i]! * (1 - alpha))
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-37: the edge and the words have enough contrast (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const surface = parse(
      await style(page.locator('#period'), '--sf-color-surface').then((hex) =>
        page.evaluate((value) => {
          const probe = document.createElement('i')
          probe.style.color = value
          document.body.append(probe)
          const { color } = getComputedStyle(probe)
          probe.remove()
          return color
        }, hex),
      ),
    ).slice(0, 3)
    const well = blend(
      await style(page.locator('#period'), 'background-color'),
      surface,
    )
    const current = choice(page, 'period', '30')
    const other = choice(page, 'period', '7')
    const edge = blend(await style(current, 'border-top-color'), well)
    expect(contrast(edge, well), 'edge').toBeGreaterThanOrEqual(3)
    const fill = blend(await style(current, 'background-color'), well)
    expect(
      contrast(blend(await style(current, 'color'), fill), fill),
      'current words',
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrast(blend(await style(other, 'color'), well), well),
      'other words',
    ).toBeGreaterThanOrEqual(4.5)
  })
}

test('R-37: the current choice has an edge, which moves nothing', async ({
  page,
}) => {
  await load(page)
  for (const [current, other] of [
    [choice(page, 'period', '30'), choice(page, 'period', '7')],
    [
      page.locator('#pages [aria-current]'),
      page.locator('#pages a:not([aria-current])'),
    ],
  ] as const) {
    expect(await style(other, 'border-top-color')).toBe('rgba(0, 0, 0, 0)')
    expect(await style(current, 'border-top-color')).not.toBe(
      'rgba(0, 0, 0, 0)',
    )
    expect(await style(current, 'font-weight')).toBe(
      await style(other, 'font-weight'),
    )
  }
  const widths = () =>
    page
      .locator('#period label')
      .evaluateAll((all) => all.map((el) => el.getBoundingClientRect().width))
  const before = await widths()
  await choice(page, 'period', '90').click()
  expect(await widths()).toEqual(before)
})

test('R-37: the keyboard focus ring is inside the choice, where a scrolling row cannot cut it', async ({
  page,
}) => {
  await load(page)
  const expectRing = async (item: Locator) => {
    await expect(item).toHaveCSS('outline-style', 'solid')
    await expect(item).toHaveCSS('outline-width', '2px')
    expect(parseFloat(await style(item, 'outline-offset'))).toBeLessThanOrEqual(
      -2,
    )
  }
  // Every arrow key: WebKit drops :focus-visible after the first.
  await input(page, 'days', 'Sat').focus()
  for (const value of ['Fri', 'Thu']) {
    await page.keyboard.press('ArrowLeft')
    await expect(input(page, 'days', value)).toBeFocused()
    await expectRing(choice(page, 'days', value))
  }
  await expect(choice(page, 'days', 'Fri')).toHaveCSS('outline-style', 'none')

  await page.locator('#pages a').first().focus()
  await page.keyboard.press('Shift')
  await expectRing(page.locator('#pages a').first())
})

test('R-37: a press shows no focus ring, also after arrow keys', async ({
  page,
}) => {
  await load(page)
  await input(page, 'period', '30').focus()
  await page.keyboard.press('ArrowRight')
  await choice(page, 'period', '7').click()
  await expect(input(page, 'period', '7')).toBeChecked()
  for (const value of ['7', '30', '90'])
    await expect(input(page, 'period', value)).not.toHaveAttribute(
      'data-sf-focus',
    )
  await expect(choice(page, 'period', '7')).toHaveCSS('outline-style', 'none')
})

test('R-109: the radio button that is pressed has the shape of its choice', async ({
  page,
}) => {
  // iOS Safari shades the pressed element in its own shape; Playwright cannot show the shade.
  await load(page)
  for (const [id, value] of [
    ['period', '7'],
    ['days', 'Sat'],
  ]) {
    const radio = input(page, id, value)
    await expect(radio).toHaveCSS('appearance', 'none')
    const radius = await style(choice(page, id, value), 'border-radius')
    expect(parseFloat(radius)).toBeGreaterThan(0)
    await expect(radio).toHaveCSS('border-radius', radius)
    const [outer, inner] = await Promise.all([
      choice(page, id, value).boundingBox(),
      radio.boundingBox(),
    ])
    expect(inner).toEqual(outer)
  }
})

test('R-37: in forced colours the current choice still stands out', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  const current = await style(choice(page, 'period', '30'), 'background-color')
  const other = await style(choice(page, 'period', '7'), 'background-color')
  expect(current).not.toBe(other)
})

test('R-38: 44px choices on one line, and nothing wider than a 320px screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  // One row each; wrapped rows have R-153.
  for (const item of await page
    .locator('.sf-segmented:not([data-wrap]) .sf-segmented__item')
    .all()) {
    const box = (await item.boundingBox())!
    // Firefox adds a rounding error of 0.00003px, depending on where the row is on the page.
    expect(box.height).toBeCloseTo(44, 2)
    expect(box.width).toBeGreaterThanOrEqual(44)
  }
  const wide = await page.evaluate(() =>
    [...document.querySelectorAll('.sf-segmented')]
      .filter(
        (el) =>
          el.getBoundingClientRect().right >
          document.documentElement.clientWidth,
      )
      .map((el) => el.id),
  )
  expect(wide).toEqual([])
  const period = await scroll(page, 'period')
  expect(period.max).toBeGreaterThan(0)
})

for (const display of ['flex', 'inline-flex', 'grid', 'block']) {
  test(`R-38: it does not widen a ${display} parent`, async ({ page }) => {
    await load(page)
    const widths = await page.locator('#days').evaluate((el, value) => {
      const parent = document.createElement('div')
      parent.style.cssText = `display:${value};width:200px`
      el.parentElement!.append(parent)
      parent.append(el)
      return [parent.scrollWidth, el.getBoundingClientRect().width]
    }, display)
    expect(widths[0]).toBe(200)
    expect(widths[1]).toBeLessThanOrEqual(200)
  })
}

for (const id of [
  'days',
  'rtl-days',
  'react-days',
  'far-links',
  'phases',
  'rtl-phases',
]) {
  test(`R-39: ${id} starts at its current choice, and the page does not move`, async ({
    page,
  }) => {
    await load(page)
    const current = row(page, id).locator(
      '.sf-segmented__item:is(:has(:checked), [aria-current])',
    )
    await expect.poll(() => inView(current)).toBe(true)
    expect((await scroll(page, id)).left).toBeGreaterThan(0)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}

test('R-39: a row that shows its current choice stays at the start', async ({
  page,
}) => {
  await load(page)
  await page.waitForTimeout(200)
  expect((await scroll(page, 'first-day')).left).toBe(0)
})

test('R-39: the script leaves a row that has been scrolled where it is', async ({
  page,
}) => {
  await load(page)
  await row(page, 'days').evaluate((el) => {
    el.scrollLeft = 10
  })
  // As when Astro's view transitions run the script again.
  await page.evaluate(() =>
    document.dispatchEvent(new Event('astro:page-load')),
  )
  await page.waitForTimeout(100)
  expect((await scroll(page, 'days')).left).toBe(10)
})

for (const id of ['react-far', 'react-far-links']) {
  test(`R-39: ${id} follows a current choice changed from outside, also once scrolled`, async ({
    page,
  }) => {
    await load(page)
    const current = row(page, id).locator(
      '.sf-segmented__item:is(:has(:checked), [aria-current])',
    )
    // In the page itself: a Playwright click could scroll the page.
    const set = (button: string) =>
      page.locator(`#${button}`).evaluate((el: HTMLButtonElement) => el.click())
    expect((await scroll(page, id)).left).toBe(0)
    await set('react-far-sun')
    await expect(current).toHaveText('Sun')
    await expect.poll(() => inView(current)).toBe(true)

    // Scrolled now: it follows a new current choice all the same.
    await set('react-far-mon')
    await expect(current).toHaveText('Mon')
    await expect.poll(() => inView(current)).toBe(true)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}

test('R-39: a row the user scrolled does not jump back when React renders again', async ({
  page,
}) => {
  await load(page)
  const ids = ['react-days', 'react-far', 'react-far-links']
  // A choice of the user's own in the uncontrolled row: React does not render for it.
  await input(page, 'react-days', 'Sat').evaluate((el: HTMLInputElement) =>
    el.click(),
  )
  for (const id of ids)
    await row(page, id).evaluate((el) => {
      // Away from the current choice: Sat in the first row, Mon in the others.
      el.scrollLeft = el.closest('#react-days') ? 0 : 150
    })
  const before = await Promise.all(ids.map((id) => scroll(page, id)))
  await page
    .locator('#react-render')
    .evaluate((el: HTMLButtonElement) => el.click())
  await expect(page.locator('#react-renders')).toHaveText('1')
  await page.waitForTimeout(100)
  expect(await Promise.all(ids.map((id) => scroll(page, id)))).toEqual(before)
})

/**
 * Loads the page with a web font for the choices that arrives only when `arrive` is called. Its
 * letters are `size` times as large, so its widths differ from the fallback's on every system.
 */
async function loadWithLateFont(page: Page, size: string) {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/late.woff2', async (route) => {
    await held
    await route.fulfill({
      path: 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
    })
  })
  await page.route('**/segmented/', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(
      '</head>',
      `<style>
        @font-face {
          font-family: Late;
          src: url('/late.woff2');
          font-display: swap;
          size-adjust: ${size};
        }
        .sf-segmented__item { font-family: Late, sans-serif; }
      </style></head>`,
    )
    await route.fulfill({ response, body })
  })
  // Not its `load` event: that can wait for the font.
  await page.goto('/segmented/', { waitUntil: 'commit' })
  await expect(page.locator('#far-links')).toBeAttached()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  return async () => {
    const item = row(page, 'days').locator('.sf-segmented__item').nth(2)
    const width = () => item.evaluate((el) => el.getBoundingClientRect().width)
    const before = await width()
    release()
    await expect
      .poll(async () => Math.abs((await width()) - before))
      .toBeGreaterThan(5)
    await page.waitForTimeout(200)
  }
}

const currentOf = (page: Page, id: string) =>
  row(page, id).locator(
    '.sf-segmented__item:is(:has(:checked), [aria-current])',
  )

for (const size of ['150%', '70%']) {
  test(`R-48: rows still show their current choice after a web font arrives late (${size})`, async ({
    page,
  }) => {
    const arrive = await loadWithLateFont(page, size)
    const ids = [
      'days',
      'rtl-days',
      'react-days',
      'far-links',
      'first-day',
      'phases',
      'rtl-phases',
    ]
    // A choice that changed before the font arrived.
    await page
      .locator('#react-far-sun')
      .evaluate((el: HTMLButtonElement) => el.click())
    ids.push('react-far', 'react-far-links')
    await expect(currentOf(page, 'react-far')).toHaveText('Sun')
    for (const id of ids)
      await expect.poll(() => inView(currentOf(page, id)), id).toBe(true)
    await arrive()
    for (const id of ids)
      await expect.poll(() => inView(currentOf(page, id)), id).toBe(true)
    expect((await scroll(page, 'first-day')).left).toBe(0)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}

test('R-48: a web font that arrives late does not move a row that was scrolled', async ({
  page,
}) => {
  const arrive = await loadWithLateFont(page, '150%')
  const ids = ['days', 'react-days', 'first-day']
  for (const id of ids) {
    await expect.poll(() => inView(currentOf(page, id)), id).toBe(true)
    await row(page, id).evaluate((el) => {
      el.scrollLeft = 30
    })
  }
  await arrive()
  for (const id of ids) expect((await scroll(page, id)).left, id).toBe(30)
})

test('R-36: React links may have the same address', async ({ page }) => {
  await load(page)
  const links = page.locator('#react-far-links a')
  await expect(links).toHaveCount(7)
  expect(
    await links.evaluateAll((all) => all.map((el) => el.textContent)),
  ).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
})

test('R-131: React links keep their elements when one before them comes or goes', async ({
  page,
}) => {
  await load(page)
  const rows = [
    ['#react-coming', 'New', ['Soon', 'For you', 'New']],
    ['#react-keyed', 'Wed', ['Mon', 'Tue', 'Wed']],
  ] as const
  for (const [row, last] of rows) {
    await page
      .locator(`${row} a`, { hasText: last })
      .evaluate((el) => el.setAttribute('data-test-mark', ''))
  }
  const toggle = page.locator('#react-toggle-middle')
  await toggle.click()
  for (const [row, last, all] of rows) {
    const links = page.locator(`${row} a`)
    await expect(links).toHaveText([all[0], all[2]])
    // The same element, not the removed one's given the next label.
    await expect(links.nth(1)).toHaveAttribute('data-test-mark', '')
    await expect(links.nth(1)).toHaveText(last)
    await expect(links.nth(0)).toHaveAttribute('aria-current', 'true')
  }
  await toggle.click()
  for (const [row, last, all] of rows) {
    const links = page.locator(`${row} a`)
    await expect(links).toHaveText([...all])
    await expect(links.nth(2)).toHaveAttribute('data-test-mark', '')
    await expect(links.nth(1)).not.toHaveAttribute('data-test-mark')
    await expect(links.nth(2)).toHaveText(last)
  }
})

test('R-39: choosing with the keyboard brings the choice into view', async ({
  page,
}) => {
  await load(page)
  await input(page, 'first-day', 'Mon').focus()
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight')
  await expect(input(page, 'first-day', 'Sat')).toBeChecked()
  await expect.poll(() => inView(choice(page, 'first-day', 'Sat'))).toBe(true)
})

test('R-39: choosing by pressing does not jump the row', async ({ page }) => {
  await load(page)
  // The second choice, whole in view.
  await choice(page, 'first-day', 'Tue').click()
  await expect(input(page, 'first-day', 'Tue')).toBeChecked()
  await page.waitForTimeout(200)
  expect((await scroll(page, 'first-day')).left).toBe(0)
})

test('R-40: the row fades only on the side that has more', async ({ page }) => {
  await load(page)
  test.skip(
    !(await page.evaluate(() =>
      CSS.supports('animation-timeline: scroll(self inline)'),
    )),
    'no scroll-driven animations: the row scrolls without a fade',
  )
  const fades = async (id: string) => [
    parseFloat(await style(row(page, id), '--sf-segmented-fade-start')),
    parseFloat(await style(row(page, id), '--sf-segmented-fade-end')),
  ]
  const to = (id: string, part: number) =>
    row(page, id).evaluate((el, at) => {
      const direction = getComputedStyle(el).direction === 'rtl' ? -1 : 1
      el.scrollLeft = direction * at * (el.scrollWidth - el.clientWidth)
    }, part)

  for (const id of ['days', 'rtl-days']) {
    await to(id, 0)
    await expect.poll(() => fades(id)).toEqual([0, 32])
    await to(id, 0.5)
    await expect.poll(() => fades(id)).toEqual([32, 32])
    await to(id, 1)
    await expect.poll(() => fades(id)).toEqual([32, 0])
  }
  // Fits: no fade.
  expect(await fades('pages')).toEqual([0, 0])

  // The start is on the right in a right-to-left row.
  expect(await style(row(page, 'days'), 'mask-image')).toContain('to right')
  expect(await style(row(page, 'rtl-days'), 'mask-image')).toContain('to left')
})

test("R-150: a count is part of the choice's name, after its label", async ({
  page,
}) => {
  await load(page)
  const views = page.locator('#counted-views')
  await expect(views).toHaveRole('group')
  await expect(
    views.getByRole('link', { name: 'Open 5 positions', exact: true }),
  ).toHaveAttribute('aria-current', 'true')
  await expect(
    views.getByRole('link', { name: 'Closed 2 positions', exact: true }),
  ).toBeVisible()
  const reports = page.getByRole('radiogroup', { name: 'Reports' })
  await expect(
    reports.getByRole('radio', { name: 'New 4', exact: true }),
  ).toBeChecked()
  await expect(
    reports.getByRole('radio', { name: 'Archived 30', exact: true }),
  ).toBeDisabled()
  const react = page.getByRole('radiogroup', { name: 'Inbox' })
  await expect(
    react.getByRole('radio', { name: 'New 4', exact: true }),
  ).toBeChecked()
  await expect(
    react.getByRole('radio', { name: 'Seen 99+ messages', exact: true }),
  ).toBeVisible()
  // The Count's own look; its words are for screen readers only.
  const link = page.locator('#counted-views a').first()
  const count = link.locator('.sf-count.sf-segmented__count')
  await expect(count).toHaveText(/^5\s*positions$/)
  expect(
    (await count.locator('.sf-count__label').boundingBox())!.width,
  ).toBeLessThanOrEqual(1)
  const [words, number] = await link.evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    const text = [...el.childNodes].find(
      (node) => node.nodeType === 3 && node.textContent!.trim(),
    )!
    range.selectNode(text)
    return [
      range.getBoundingClientRect().right,
      el.querySelector('.sf-count')!.getBoundingClientRect().left,
    ]
  })
  expect(number).toBeGreaterThan(words)
})

test('R-150: a choice with a count is 44px tall and keeps its current edge', async ({
  page,
}) => {
  await load(page)
  for (const item of await page
    .locator(
      '#counted-views .sf-segmented__item, #counted-period .sf-segmented__item',
    )
    .all())
    expect((await item.boundingBox())!.height).toBeCloseTo(44, 2)
  const current = page.locator('#counted-views a[aria-current]')
  const other = page.locator('#counted-views a:not([aria-current])')
  expect(await style(current, 'border-top-color')).not.toBe(
    await style(other, 'border-top-color'),
  )
  // A disabled choice's count fades with it.
  expect(await style(choice(page, 'counted-period', 'old'), 'opacity')).toBe(
    '0.6',
  )
})

for (const id of ['phases', 'rtl-phases'])
  test(`R-151: a dot in the given colour before the label, skipped by screen readers (${id})`, async ({
    page,
  }) => {
    await load(page)
    const offer = page.locator(`#${id} a[aria-current]`)
    await expect(offer).toHaveAccessibleName('Offer 1 positions')
    const mark = offer.locator('.sf-segmented__mark')
    await expect(mark).toHaveAttribute('aria-hidden', 'true')
    expect(await style(mark, 'background-color')).toBe('rgb(22, 163, 74)')
    const [dot, text] = await offer.evaluate((el) => {
      const range = document.createRange()
      const node = [...el.childNodes].find(
        (child) => child.nodeType === 3 && child.textContent!.trim(),
      )!
      range.selectNode(node)
      return [
        el.querySelector('.sf-segmented__mark')!.getBoundingClientRect(),
        range.getBoundingClientRect(),
      ].map((box) => ({
        left: box.left,
        right: box.right,
        middle: box.top + box.height / 2,
        width: box.width,
      }))
    })
    expect(dot.width).toBeCloseTo(8, 0)
    // Before the words, in the line's own direction, and centred on them.
    if (id === 'phases') expect(dot.right).toBeLessThanOrEqual(text.left)
    else expect(dot.left).toBeGreaterThanOrEqual(text.right)
    expect(Math.abs(dot.middle - text.middle)).toBeLessThanOrEqual(2)
    // "All" has no colour of its own, so no dot.
    await expect(
      page.locator(`#${id} a`).first().locator('.sf-segmented__mark'),
    ).toHaveCount(0)
  })

test("R-151: in forced colours a dot takes its choice's system colour, and a count stays readable", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  // What a system colour resolves to here. WebKit matches the media query but forces nothing
  // itself, so the test reads the kit's own choice of colour, not the item's forced one.
  const system = (name: string) =>
    page.evaluate((value) => {
      const probe = document.createElement('span')
      probe.style.cssText = `forced-color-adjust: none; color: ${value}`
      document.body.append(probe)
      const colour = getComputedStyle(probe).color
      probe.remove()
      return colour
    }, name)
  const cases = [
    ['#phases a[aria-current]', 'HighlightText'],
    ['#phases a:not([aria-current]) >> nth=1', 'LinkText'],
    ['#counted-period label:has(:checked)', 'HighlightText'],
    ['#counted-period label:has(input[value="seen"])', 'CanvasText'],
    ['#counted-period label:has(:disabled)', 'GrayText'],
  ] as const
  for (const [selector, name] of cases) {
    const item = page.locator(selector)
    expect(
      await style(item.locator('.sf-segmented__mark'), 'background-color'),
      selector,
    ).toBe(await system(name))
    const count = item.locator('.sf-segmented__count')
    expect(await style(count, 'color'), selector).not.toBe(
      await style(count, 'background-color'),
    )
    // A disabled choice's count is grey like its dot; the others' is the text's colour.
    expect(await style(count, 'color'), selector).toBe(
      await system(name === 'GrayText' ? 'GrayText' : 'CanvasText'),
    )
  }
})

/** Each choice's box in a wrapped row, and how its row is scrolled. */
const layout = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((root) => {
    const row = root.querySelector<HTMLElement>('.sf-segmented__row')!
    const items = [...row.querySelectorAll('.sf-segmented__item')].map((el) =>
      el.getBoundingClientRect(),
    )
    return {
      root: root.getBoundingClientRect(),
      // The parent's content width, which a wrapped row fills.
      place: (() => {
        const parent = root.parentElement!
        const style = getComputedStyle(parent)
        return (
          parent.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight)
        )
      })(),
      overflow: row.scrollWidth - row.clientWidth,
      mask: getComputedStyle(row).maskImage,
      items: items.map((box) => ({
        left: Math.round(box.left),
        right: Math.round(box.right),
        top: Math.round(box.top),
        width: box.width,
        height: box.height,
      })),
    }
  })

/** How many choices share the first line. */
const perRow = (items: { top: number }[]) =>
  items.filter((item) => item.top === items[0]!.top).length

for (const width of [320, 1000])
  test(`R-153: wrapped choices are equal columns over the whole width, with no scrolling (${width}px)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await load(page)
    for (const id of ['stages', 'links-wrap', 'react-stages']) {
      const box = await layout(page, id)
      expect(box.overflow, id).toBeLessThanOrEqual(0)
      expect(box.mask, id).toBe('none')
      expect(Math.abs(box.root.width - box.place), id).toBeLessThan(1)
      expect(box.root.right, id).toBeLessThanOrEqual(width)
      for (const item of box.items) {
        expect(item.height, id).toBeGreaterThanOrEqual(43.9)
        expect(Math.abs(item.width - box.items[0]!.width), id).toBeLessThan(1)
      }
    }
    // Six stages: more than one line on a phone, one line on a wide screen.
    const stages = await layout(page, 'stages')
    if (width === 320) expect(perRow(stages.items)).toBeLessThan(6)
    else expect(perRow(stages.items)).toBe(6)
    // Nothing to scroll to: the page stays at the top.
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

for (const width of [320, 1000])
  test(`R-154: --sf-segmented-columns fixes the columns and never overflows (${width}px)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await load(page)
    const box = await layout(page, 'stages-columns')
    expect(perRow(box.items)).toBe(3)
    expect(box.overflow).toBeLessThanOrEqual(0)
    expect(box.root.right).toBeLessThanOrEqual(width)
    // A long label wraps inside its own column; its neighbour stays as wide.
    const long = await layout(page, 'long-wrap')
    expect(perRow(long.items)).toBe(2)
    expect(Math.abs(long.items[0]!.width - long.items[1]!.width)).toBeLessThan(
      1,
    )
    // The words stay inside their choice (the radio button reaches 1px past it, R-109).
    const words = await page
      .locator('#long-wrap label')
      .first()
      .evaluate((el) => {
        const outer = el.getBoundingClientRect()
        const inner = el.querySelector('span')!.getBoundingClientRect()
        return [inner.left - outer.left, outer.right - inner.right]
      })
    for (const room of words) expect(room).toBeGreaterThanOrEqual(0)
    if (width === 320)
      expect(long.items[0]!.height).toBeGreaterThan(long.items[1]!.height - 1)
  })

test('R-154: wrapped choices start on the right, right to left', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await load(page)
  const box = await layout(page, 'rtl-stages')
  expect(box.items[0]!.right).toBeGreaterThan(box.items[1]!.right)
  expect(
    Math.abs(box.items[0]!.right - Math.round(box.root.right)),
  ).toBeLessThan(12)
})

const WORDS = ['words', 'links-words', 'react-words', 'react-links-words']

/** The width each choice's words ask for, with the choice's own padding and edge. */
const wanted = (page: Page, id: string) =>
  page.locator(`#${id} .sf-segmented__item`).evaluateAll((items) =>
    items.map((el) => {
      const copy = el.cloneNode(true) as HTMLElement
      // No second radio button in the group.
      copy.querySelector('input')?.remove()
      copy.style.cssText =
        'position: absolute; width: max-content; max-width: none; white-space: nowrap'
      el.parentElement!.append(copy)
      const { width } = copy.getBoundingClientRect()
      copy.remove()
      return width
    }),
  )

test('R-221: with wrap="words" each choice is as wide as its words, in a well that ends with them', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 800 })
  await load(page)
  for (const id of WORDS) {
    const box = await layout(page, id)
    expect(box.items, id).toHaveLength(4)
    expect(perRow(box.items), id).toBe(4)
    expect(box.overflow, id).toBeLessThanOrEqual(0)
    expect(box.mask, id).toBe('none')
    const widths = await wanted(page, id)
    box.items.forEach((item, index) =>
      expect(Math.abs(item.width - widths[index]!), id).toBeLessThan(1),
    )
    // The well ends with its last choice: its gap and edge, no empty room.
    expect(box.root.width, id).toBeLessThan(box.place - 100)
    expect(box.root.right - box.items[3]!.right, id).toBeLessThan(10)
    // A short name is still a touch target.
    expect(box.items[0]!.width, id).toBeGreaterThanOrEqual(43.9)
  }
})

test('R-221: at 320px they wrap into rows, keep their widths and stay on the screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await load(page)
  for (const id of WORDS) {
    const box = await layout(page, id)
    const lines = new Set(box.items.map((item) => item.top)).size
    expect(lines, id).toBeGreaterThan(1)
    expect(box.overflow, id).toBeLessThanOrEqual(0)
    expect(box.root.right, id).toBeLessThanOrEqual(320)
    const widths = await wanted(page, id)
    box.items.forEach((item, index) => {
      expect(item.height, id).toBeGreaterThanOrEqual(43.9)
      expect(item.right, id).toBeLessThanOrEqual(Math.round(box.root.right))
      // Its words' width, or the whole line where they need more.
      if (widths[index]! < box.root.width - 20)
        expect(Math.abs(item.width - widths[index]!), id).toBeLessThan(1)
    })
  }
  // Nothing to scroll to: the page stays at the top.
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('R-221: a name longer than the row wraps inside its choice, also one long word', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await load(page)
  const item = page.locator('#words .sf-segmented__item').nth(1)
  const words = item.locator('span')
  for (const text of [
    'Exhibitions, guided tours and evenings with the artists',
    'Donaudampfschifffahrtsgesellschaftskapitänsmütze',
  ]) {
    await words.evaluate((el, text) => {
      el.textContent = text
    }, text)
    const box = await layout(page, 'words')
    expect(box.overflow, text).toBeLessThanOrEqual(0)
    expect(box.root.right, text).toBeLessThanOrEqual(320)
    const inside = await item.evaluate((el) => {
      const outer = el.getBoundingClientRect()
      const range = document.createRange()
      range.selectNodeContents(el.querySelector('span')!)
      const inner = range.getBoundingClientRect()
      return [inner.left - outer.left, outer.right - inner.right]
    })
    for (const room of inside) expect(room, text).toBeGreaterThanOrEqual(0)
  }
})

test('R-221: --sf-segmented-columns still makes equal columns, such as one on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await load(page)
  const box = await layout(page, 'words-column')
  expect(new Set(box.items.map((item) => item.top)).size).toBe(4)
  for (const item of box.items)
    expect(Math.abs(item.width - box.items[0]!.width)).toBeLessThan(1)
  expect(Math.abs(box.root.width - box.place)).toBeLessThan(1)
  expect(box.overflow).toBeLessThanOrEqual(0)
})

/** The bar of a saved choice: its height and colour, or nothing. */
const bar = (item: Locator) =>
  item.evaluate((el) => {
    const style = getComputedStyle(el, '::after')
    return style.content === 'none'
      ? null
      : { height: style.height, colour: style.backgroundColor }
  })

test('R-155: the saved choice has a bar and words of its own, apart from the chosen one', async ({
  page,
}) => {
  await load(page)
  const group = page.getByRole('radiogroup', { name: 'Stage', exact: true })
  const saved = choice(page, 'stages', 'interview')
  await expect(saved).toHaveAttribute('data-current', '')
  await expect(
    group.getByRole('radio', { name: 'Interview (saved)', exact: true }),
  ).toBeChecked()
  const text = await style(saved, 'color')
  expect(await bar(saved)).toEqual({ height: '3px', colour: text })
  expect(await bar(choice(page, 'stages', 'offer'))).toBeNull()
  // Choosing another: the new one gets the chosen edge, the saved one keeps its bar.
  await choice(page, 'stages', 'offer').click()
  await expect(input(page, 'stages', 'offer')).toBeChecked()
  expect(await bar(saved)).not.toBeNull()
  await expect(choice(page, 'stages', 'offer')).not.toHaveAttribute(
    'data-current',
  )
  expect(
    await style(choice(page, 'stages', 'offer'), 'border-top-color'),
  ).not.toBe(await style(saved, 'border-top-color'))
  // React marks it the same way.
  await expect(
    page
      .getByRole('radiogroup', { name: 'Stage in React' })
      .getByRole('radio', { name: 'Offer (saved)', exact: true }),
  ).toBeChecked()
  await expect(choice(page, 'react-stages', 'offer')).toHaveAttribute(
    'data-current',
    '',
  )
})

test('R-155: hover tints a saved choice that is not the chosen one', async ({
  page,
}) => {
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(hover: hover)').matches)),
    'this device has no hover',
  )
  // Interview is saved; choose another, then hover the saved one and compare with a plain one.
  await choice(page, 'stages', 'offer').click()
  const saved = choice(page, 'stages', 'interview')
  const plain = choice(page, 'stages', 'waiting')
  const resting = await style(saved, 'background-color')
  await plain.hover()
  const tint = await style(plain, 'background-color')
  await saved.hover()
  await expect.poll(() => style(saved, 'background-color')).toBe(tint)
  expect(tint).not.toBe(resting)
})

test('R-155: the saved bar sits below the words, also when a long label wraps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await load(page)
  for (const [id, value] of [
    ['long-wrap', 'a'],
    ['stages', 'interview'],
  ] as const) {
    const room = await choice(page, id, value).evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el.querySelector('span')!)
      const words = range.getBoundingClientRect()
      const item = el.getBoundingClientRect()
      const bar = getComputedStyle(el, '::after')
      const border = parseFloat(getComputedStyle(el).borderBottomWidth)
      // The bar's top, from its distance to the bottom of the padding box.
      const top =
        item.bottom - border - parseFloat(bar.bottom) - parseFloat(bar.height)
      return top - words.bottom
    })
    expect(room, id).toBeGreaterThanOrEqual(0)
  }
})

test("R-155: in forced colours the saved bar takes its choice's system colour", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  const system = (name: string) =>
    page.evaluate((value) => {
      const probe = document.createElement('span')
      probe.style.cssText = `forced-color-adjust: none; color: ${value}`
      document.body.append(probe)
      const colour = getComputedStyle(probe).color
      probe.remove()
      return colour
    }, name)
  const saved = choice(page, 'stages', 'interview')
  expect((await bar(saved))!.colour).toBe(await system('HighlightText'))
  await choice(page, 'stages', 'offer').click()
  expect((await bar(saved))!.colour).toBe(await system('CanvasText'))
})

test('R-156: wrapped choices keep the arrow keys', async ({ page }) => {
  await load(page)
  await input(page, 'stages', 'interview').focus()
  await page.keyboard.press('ArrowRight')
  await expect(input(page, 'stages', 'offer')).toBeChecked()
  await expect(input(page, 'stages', 'offer')).toBeFocused()
  // The saved one stays marked.
  await expect(choice(page, 'stages', 'interview')).toHaveAttribute(
    'data-current',
    '',
  )
})

test('gallery: the Segmented card has a live one', async ({ page }) => {
  await page.goto('/')
  await choice(page, 'gallery-segmented', 'board').click()
  await expect(input(page, 'gallery-segmented', 'board')).toBeChecked()
})

/** `colour` resolved inside `where`, so its custom properties and `light-dark()` count. */
const resolved = (where: Locator, colour: string) =>
  where.evaluate((el, value) => {
    const probe = document.createElement('i')
    probe.style.color = value
    el.append(probe)
    const result = getComputedStyle(probe).color
    probe.remove()
    return result
  }, colour)

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-160: a saved choice's own pair holds, also while it is the chosen one (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const saved = choice(page, 'saved-pair', 'interview')
    await expect(input(page, 'saved-pair', 'interview')).toBeChecked()
    const words = await resolved(saved, 'light-dark(#ffffff, #111827)')
    const ground = await resolved(saved, 'light-dark(#111827, #f9fafb)')
    const check = async (state: string) => {
      expect(await style(saved, 'color'), `${state}: words`).toBe(words)
      expect(await style(saved, 'background-color'), `${state}: ground`).toBe(
        ground,
      )
      expect(
        contrast(
          parse(await style(saved, 'color')),
          parse(await style(saved, 'background-color')),
        ),
        `${state}: contrast`,
      ).toBeGreaterThanOrEqual(4.5)
    }
    await check('saved and chosen')
    // Choosing another: the saved one keeps its pair.
    await choice(page, 'saved-pair', 'offer').click()
    await expect(input(page, 'saved-pair', 'offer')).toBeChecked()
    await page.mouse.move(0, 0)
    await check('saved, not chosen')
    // Without the pair, a saved and chosen choice keeps the text colour, as before.
    const plain = choice(page, 'stages', 'interview')
    await expect(input(page, 'stages', 'interview')).toBeChecked()
    expect(await style(plain, 'color')).toBe(
      await resolved(plain, 'var(--sf-color-text)'),
    )
  })
}

test.describe("R-181: a choice's count takes a tone and a solid look", () => {
  /** A colour token as the screen has it here, in `rgb()`. */
  const token = (page: Page, name: string) =>
    page.locator('#orders').evaluate((root, value) => {
      const probe = root.appendChild(document.createElement('i'))
      probe.style.color = `var(${value})`
      const colour = getComputedStyle(probe).color
      probe.remove()
      return colour
    }, name)
  const count = (page: Page, id: string, name: string) =>
    page
      .locator(`#${id} .sf-segmented__item`)
      .filter({ hasText: name })
      .locator('.sf-segmented__count')

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`strong attention is solid, problem is tinted, and an unset count stays neutral (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await load(page)
      const attention = await token(page, '--sf-color-attention')
      for (const id of ['orders', 'orders-links']) {
        const strong = count(page, id, 'New')
        await expect(strong).toHaveAttribute('data-tone', 'attention')
        await expect(strong).toHaveAttribute('data-strong', '')
        expect(await style(strong, 'background-color')).toBe(attention)
        // Its number is readable on its own fill, on the current choice or not.
        const fill = parse(await style(strong, 'background-color'))
        expect(
          contrast(parse(await style(strong, 'color')), fill),
        ).toBeGreaterThanOrEqual(3)
        const problem = count(page, id, 'Late')
        await expect(problem).toHaveAttribute('data-tone', 'problem')
        await expect(problem).not.toHaveAttribute('data-strong')
        await expect(count(page, id, 'Done')).toHaveAttribute(
          'data-tone',
          'neutral',
        )
        expect(await style(problem, 'background-color')).not.toBe(
          await style(count(page, id, 'Done'), 'background-color'),
        )
      }
      // The words are part of the name, as before.
      await expect(page.locator('#orders label:has(:checked)')).toContainText(
        'New',
      )
      await expect(
        page.getByRole('radio', { name: 'New 3 orders' }),
      ).toBeChecked()
    })
  }

  test('in forced colours a toned and strong count is the system text on its background, also on the current choice', async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    await load(page)
    test.skip(
      !(await page.evaluate(
        () => matchMedia('(forced-colors: active)').matches,
      )),
      'this engine has no forced colours',
    )
    const system = (name: string) =>
      page.evaluate((value) => {
        const probe = document.createElement('span')
        probe.style.cssText = `forced-color-adjust: none; color: ${value}`
        document.body.append(probe)
        const colour = getComputedStyle(probe).color
        probe.remove()
        return colour
      }, name)
    for (const [id, name] of [
      ['orders', 'New'],
      ['orders', 'Late'],
      ['orders-links', 'New'],
      ['orders-links', 'Done'],
    ] as const) {
      const it = count(page, id, name)
      expect(await style(it, 'color'), `${id} ${name}`).toBe(
        await system('CanvasText'),
      )
      expect(await style(it, 'background-color'), `${id} ${name}`).toBe(
        await system('Canvas'),
      )
    }
  })
})
