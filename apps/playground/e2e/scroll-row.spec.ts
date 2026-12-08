import { expect, test, type Locator, type Page } from '@playwright/test'

// ScrollRow: requirements R-105 to R-108 and R-137 in docs/SPEC.md. The code it shares with Segmented
// (starting at the current item, late web fonts) is also proven by segmented.spec.ts (R-39, R-48).

async function load(page: Page) {
  await page.goto('/scroll-row/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  await expect(
    page.locator('[aria-label="React demo"][data-hydrated]'),
  ).toHaveCount(1)
}

const row = (page: Page, id: string) => page.locator(`#${id}`)

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

const scroll = (page: Page, id: string) =>
  row(page, id).evaluate((el) => ({
    left: Math.abs(el.scrollLeft),
    max: el.scrollWidth - el.clientWidth,
  }))

/** Whether `item` is whole inside its row's visible part. */
const inView = (item: Locator) =>
  item.evaluate((el) => {
    const outer = el.closest('.sf-scroll-row')!.getBoundingClientRect()
    const inner = el.getBoundingClientRect()
    return inner.left >= outer.left - 1 && inner.right <= outer.right + 1
  })

const pressed = (page: Page, id: string) =>
  row(page, id).locator('[aria-pressed="true"]')

test('R-105: one row that scrolls, and nothing wider than a 320px screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  for (const id of ['chips', 'days', 'tiles', 'rtl', 'react-chips']) {
    expect((await scroll(page, id)).max, id).toBeGreaterThan(0)
    // One row: every item has the same top.
    const tops = await row(page, id).evaluate((el) =>
      [...el.children].map((item) => item.getBoundingClientRect().top),
    )
    expect(new Set(tops).size, id).toBe(1)
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true)
  expect(await style(row(page, 'chips'), 'overscroll-behavior-x')).toBe(
    'contain',
  )
})

for (const display of ['flex', 'grid', 'block']) {
  test(`R-105: it does not widen a ${display} parent`, async ({ page }) => {
    await load(page)
    const widths = await row(page, 'chips').evaluate((el, value) => {
      const parent = document.createElement('div')
      parent.style.cssText = `display:${value};width:200px`
      el.parentElement!.append(parent)
      parent.append(el)
      return [parent.scrollWidth, el.getBoundingClientRect().width]
    }, display)
    // The room for focus rings sticks out by 4px on each side, and is taken back by its margin.
    expect(widths[0]).toBeLessThanOrEqual(208)
    expect(widths[1]).toBeLessThanOrEqual(208)
  })
}

test('R-105: a focus ring around an item is not cut off, and the room for it takes no space', async ({
  page,
}) => {
  await load(page)
  const box = (await row(page, 'fits').boundingBox())!
  const first = (await row(page, 'fits')
    .locator('.tile')
    .first()
    .boundingBox())!
  // The items line up with the content around the row, as without that room.
  const heading = (await page
    .locator('.rows h3', { hasText: /^Fits$/ })
    .boundingBox())!
  expect(first.x).toBeCloseTo(heading.x, 0)
  expect(first.x - box.x).toBeCloseTo(4, 0)
  // An outline of 2px at 2px from the item fits inside the row's 4px.
  expect(await style(row(page, 'fits'), 'padding-top')).toBe('4px')
})

test('R-105: an item reached with Tab is scrolled into view, clear of the fade', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  const chips = row(page, 'react-chips')
  await page
    .locator('#react-row-first')
    .evaluate((el: HTMLElement) => el.click())
  await expect
    .poll(async () => (await scroll(page, 'react-chips')).left)
    .toBe(0)
  await chips.locator('.chip').first().focus()
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (let i = 0; i < 6; i++) await page.keyboard.press(tab)
  const focused = chips.locator('.chip:focus')
  await expect(focused).toHaveText('Drinks')
  await expect.poll(() => inView(focused)).toBe(true)
  const clear = await focused.evaluate((el) => {
    const outer = el.closest('.sf-scroll-row')!.getBoundingClientRect()
    return outer.right - el.getBoundingClientRect().right
  })
  // The fade is 2rem; a little less where the browser rounds.
  expect(clear).toBeGreaterThanOrEqual(24)
})

test('R-106: the row fades only on the side that has more', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  test.skip(
    !(await page.evaluate(() =>
      CSS.supports('animation-timeline: scroll(self inline)'),
    )),
    'no scroll-driven animations: the row scrolls without a fade',
  )
  // Under 2px counts as none: a row of fractional width cannot be scrolled the last fraction of a
  // pixel, so at its end Chromium keeps a fade of 1px.
  const fades = async (id: string) =>
    [
      parseFloat(await style(row(page, id), '--sf-scroll-row-fade-start')),
      parseFloat(await style(row(page, id), '--sf-scroll-row-fade-end')),
    ].map((fade) => (fade < 2 ? 0 : fade))
  const to = (id: string, part: number) =>
    row(page, id).evaluate((el, at) => {
      const direction = getComputedStyle(el).direction === 'rtl' ? -1 : 1
      el.scrollLeft = direction * at * (el.scrollWidth - el.clientWidth)
    }, part)

  for (const id of ['tiles', 'rtl']) {
    await to(id, 0)
    await expect.poll(() => fades(id)).toEqual([0, 32])
    await to(id, 0.5)
    await expect.poll(() => fades(id)).toEqual([32, 32])
    await to(id, 1)
    await expect.poll(() => fades(id)).toEqual([32, 0])
  }
  expect(await fades('fits')).toEqual([0, 0])
  expect(await style(row(page, 'tiles'), 'mask-image')).toContain('to right')
  expect(await style(row(page, 'rtl'), 'mask-image')).toContain('to left')
})

test('R-106: no fade in forced colours', async ({ page, browserName }) => {
  test.skip(
    browserName !== 'chromium',
    'forced colours are emulated in Chromium',
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  expect(await style(row(page, 'tiles'), 'mask-image')).toBe('none')
})

for (const [id, current] of [
  ['chips', '[aria-pressed="true"]'],
  ['days', '[aria-current]'],
  ['rtl', '[aria-pressed="true"]'],
] as const) {
  test(`R-107: ${id} starts at its current item, and the page does not move`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 700 })
    await load(page)
    await expect.poll(() => inView(row(page, id).locator(current))).toBe(true)
    expect((await scroll(page, id)).left).toBeGreaterThan(0)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}

test('R-107: a row that shows its current item stays at the start', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  await page.waitForTimeout(200)
  expect((await scroll(page, 'react-chips')).left).toBe(0)
})

test('R-107: the row follows an item made current from outside, also once scrolled', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  const days = row(page, 'days')
  await expect.poll(() => inView(days.locator('[aria-current]'))).toBe(true)
  // In the page itself: a Playwright click could scroll the page.
  await page.locator('#days-later').evaluate((el: HTMLElement) => el.click())
  await expect(days.locator('[aria-current]')).toHaveText('Thu 10')
  await expect.poll(() => inView(days.locator('[aria-current]'))).toBe(true)

  // React state: the row follows without any call.
  const chips = row(page, 'react-chips')
  await page.locator('#react-row-far').evaluate((el: HTMLElement) => el.click())
  await expect(pressed(page, 'react-chips')).toHaveText('Desserts')
  await expect.poll(() => inView(pressed(page, 'react-chips'))).toBe(true)
  expect((await scroll(page, 'react-chips')).left).toBeGreaterThan(0)
  await page
    .locator('#react-row-first')
    .evaluate((el: HTMLElement) => el.click())
  await expect
    .poll(() => inView(chips.locator('[aria-pressed="true"]')))
    .toBe(true)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('R-107: a row the user scrolled stays when React renders again without a change', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  await row(page, 'react-chips').evaluate((el) => {
    el.scrollLeft = 50
  })
  await page
    .locator('#react-row-render')
    .evaluate((el: HTMLElement) => el.click())
  await expect(page.locator('[aria-label="React demo"]')).toHaveAttribute(
    'data-renders',
    '1',
  )
  await page.waitForTimeout(100)
  expect((await scroll(page, 'react-chips')).left).toBe(50)
})

test('R-107: pressing a chip in view does not move the row', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  const before = (await scroll(page, 'chips')).left
  const visible = row(page, 'chips').getByRole('button', { name: 'Salads' })
  await expect.poll(() => inView(visible)).toBe(true)
  await visible.evaluate((el: HTMLElement) => el.click())
  await expect(visible).toHaveAttribute('aria-pressed', 'true')
  await page.waitForTimeout(100)
  expect((await scroll(page, 'chips')).left).toBe(before)
})

test('R-108: a labelled row is a named region, or the role it was given', async ({
  page,
}) => {
  await load(page)
  await expect(page.getByRole('region', { name: 'Photos' })).toHaveId('tiles')
  await expect(page.getByRole('list', { name: 'Days' })).toHaveId('days')
  await expect(
    page.getByRole('group', { name: 'Category', exact: true }),
  ).toHaveId('chips')
})

test('R-108: a labelled row with nothing focusable is a Tab stop while it scrolls, and the arrows scroll it', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  const tiles = row(page, 'tiles')
  await expect(tiles).toHaveAttribute('tabindex', '0')
  // Fits: no Tab stop.
  await expect(row(page, 'fits')).not.toHaveAttribute('tabindex')
  await tiles.focus()
  await expect(tiles).toBeFocused()
  // Playwright's WebKit does not scroll a focused box by arrow keys; Chromium and Firefox show it.
  if (browserName !== 'webkit') {
    await page.keyboard.press('ArrowRight')
    await expect
      .poll(async () => (await scroll(page, 'tiles')).left)
      .toBeGreaterThan(0)
  }

  // Two tiles left: it fits, and is no longer a Tab stop.
  await tiles.evaluate((el) => {
    while (el.children.length > 2) el.lastElementChild!.remove()
  })
  await expect(tiles).not.toHaveAttribute('tabindex')
})

test('R-108: a row with focusable items is never a Tab stop itself', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  for (const id of ['chips', 'days', 'react-chips'])
    await expect(row(page, id), id).toHaveAttribute('tabindex', '-1')
  // Tab goes from the last chip to the next control, not to a row.
  await row(page, 'chips').locator('.chip').last().focus()
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(row(page, 'days').locator('a').first()).toBeFocused()
})

test("R-108: the Tab stop follows the items' widths and the row's name", async ({
  page,
}) => {
  await load(page)
  const fits = row(page, 'fits')
  await expect(fits).not.toHaveAttribute('tabindex')
  // Only the items grow, as with a late web font: the row's own box stays.
  await fits.evaluate((el) => {
    for (const tile of el.querySelectorAll<HTMLElement>('.tile'))
      tile.style.width = '30rem'
  })
  await expect(fits).toHaveAttribute('tabindex', '0')
  // Without a name, no Tab stop; with one again, a Tab stop.
  await fits.evaluate((el) => el.removeAttribute('aria-label'))
  await expect(fits).not.toHaveAttribute('tabindex')
  await fits.evaluate((el) => el.setAttribute('aria-label', 'Sizes'))
  await expect(fits).toHaveAttribute('tabindex', '0')
})

test('R-108: hidden and inert controls do not count as focusable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  const tiles = row(page, 'tiles')
  await expect(tiles).toHaveAttribute('tabindex', '0')
  await tiles.evaluate((el) => {
    el.insertAdjacentHTML(
      'beforeend',
      '<div class="tile"><button hidden>Hidden</button></div>' +
        '<div class="tile" inert><button>Inert</button></div>',
    )
  })
  await page.waitForTimeout(100)
  await expect(tiles).toHaveAttribute('tabindex', '0')
  // A control that can take focus: the row is no Tab stop itself.
  await tiles.evaluate((el) => {
    el.insertAdjacentHTML(
      'beforeend',
      '<div class="tile"><button>Shown</button></div>',
    )
  })
  await expect(tiles).toHaveAttribute('tabindex', '-1')
})

test('R-107: a pressed toggle deep inside an item does not make it current', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await load(page)
  const tiles = row(page, 'tiles')
  // A card at the end with a pressed "favourite" button two levels down.
  await tiles.evaluate((el) => {
    el.insertAdjacentHTML(
      'beforeend',
      '<div class="tile"><div><button aria-pressed="true">Favourite</button></div></div>',
    )
  })
  await page.waitForTimeout(200)
  expect((await scroll(page, 'tiles')).left).toBe(0)
  // On the item itself it does.
  await tiles.evaluate((el) =>
    el.lastElementChild!.setAttribute('aria-current', 'true'),
  )
  await expect
    .poll(() => inView(tiles.locator(':scope > :last-child')))
    .toBe(true)
  expect((await scroll(page, 'tiles')).left).toBeGreaterThan(0)
})

test('gallery: the Scroll row card has a live one', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#gallery-scroll-row[data-dir]')).toHaveCount(1)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('R-105, R-108: the row scrolls, and the script set no Tab stop', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 700 })
    await page.goto('/scroll-row/')
    expect((await scroll(page, 'chips')).max).toBeGreaterThan(0)
    await expect(row(page, 'tiles')).not.toHaveAttribute('tabindex')
    await expect(row(page, 'tiles')).not.toHaveAttribute('data-dir')
  })
})

// R-137: a row with focusable items has `tabindex="-1"` (R-108), and Safari focuses it, not the
// button, when a button in it is clicked. Focus still goes back to the button that opened.

test('R-137: a dialog opened from a chip in a row gives focus back to the chip', async ({
  page,
}) => {
  await load(page)
  const chip = page.locator('#react-open-dates')
  await chip.click()
  const dialog = page.locator('#react-dates-modal')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(chip).toBeFocused()
})

test('R-137: a menu opened from a chip in a row gives focus back to the chip', async ({
  page,
}) => {
  await load(page)
  const trigger = page.locator('#sort-menu-trigger')
  await trigger.click()
  const menu = page.locator('#sort-menu')
  await expect(menu).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('R-137: after a press elsewhere in the row, a chip opened by keyboard gets focus back', async ({
  page,
}) => {
  await load(page)
  // A press on another chip in the row, then the keyboard: the focused chip is the opener.
  await row(page, 'react-openers')
    .getByRole('button', { name: 'Price' })
    .click()
  const chip = page.locator('#react-open-dates')
  await chip.focus()
  await page.keyboard.press('Enter')
  const dialog = page.locator('#react-dates-modal')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(chip).toBeFocused()
})
