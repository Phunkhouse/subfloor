import { expect, test, type Page } from '@playwright/test'

// R-84 (SUB-37): moving focus into a popover, through a menu and back to its button never scrolls
// the page, also where the root's `scroll-padding` (fixed bars) covers the button. Chromium and
// WebKit scrolled the page as a menu focused its first item beside the padded edge.

const PADDING = 200

/**
 * Makes the page long and scrolls it, sets a top `scroll-padding` as a page with a fixed bar does,
 * and puts `part` in that bar: fixed, its top at `y`. Returns the page's scroll position.
 */
const pin = (page: Page, part: string, y = 120) =>
  page.evaluate(
    ([part, y, padding]) => {
      document.body.style.paddingBlock = '1500px'
      document.documentElement.style.scrollPaddingTop = `${padding}px`
      scrollTo({ top: 1500, behavior: 'instant' })
      const el = document.querySelector<HTMLElement>(part)!
      el.style.cssText += `; position: fixed; top: ${y}px; left: 16px; z-index: 10; max-width: 300px`
      return scrollY
    },
    [part, y, PADDING] as const,
  )

const scrolled = (page: Page) => page.evaluate(() => scrollY)

/** Focuses the button without the browser's own focus scroll. */
const focusQuietly = (page: Page, selector: string) =>
  page
    .locator(selector)
    .evaluate((el: HTMLElement) => el.focus({ preventScroll: true }))

async function loadPopovers(page: Page) {
  await page.goto('/popover/')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-sf-popover], [data-sf-menu]')].every(
      (el) => el.hasAttribute('data-state'),
    ),
  )
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
}

for (const id of ['actions-menu', 'react-menu']) {
  test(`R-84: ${id} opened by keyboard under a fixed bar: the page stays while focus moves in, through and back`, async ({
    page,
  }) => {
    await loadPopovers(page)
    const trigger = `#${id}-trigger`
    const menu = page.locator(`#${id}`)
    const at = await pin(page, trigger)
    await focusQuietly(page, trigger)

    await page.keyboard.press('Enter')
    await expect(menu).toHaveAttribute('data-state', 'open')
    await expect(menu.getByRole('menuitem').first()).toBeFocused()
    expect(await scrolled(page)).toBe(at)

    await page.keyboard.press('End')
    await expect(menu.getByRole('menuitem').last()).toBeFocused()
    await page.keyboard.press('Home')
    await page.keyboard.press('ArrowDown')
    expect(await scrolled(page)).toBe(at)

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(page.locator(trigger)).toBeFocused()
    expect(await scrolled(page)).toBe(at)
  })

  test(`R-84: ${id} opened by a click under a fixed bar: the page stays`, async ({
    page,
  }) => {
    await loadPopovers(page)
    const trigger = `#${id}-trigger`
    const menu = page.locator(`#${id}`)
    const at = await pin(page, trigger)
    await page.locator(trigger).click()
    await expect(menu).toHaveAttribute('data-state', 'open')
    await expect(menu.getByRole('menuitem').first()).toBeFocused()
    expect(await scrolled(page)).toBe(at)
    // By the mouse at its place: a locator's click first scrolls the item into view itself, and
    // that scroll honours the padding too, so it would move the page, not the menu.
    const box = (await menu.getByRole('menuitem').first().boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(menu).toBeHidden()
    expect(await scrolled(page)).toBe(at)
  })
}

test('R-84: a menu too short for its items still scrolls itself to the focused one', async ({
  page,
}) => {
  await loadPopovers(page)
  const trigger = '#actions-menu-trigger'
  const menu = page.locator('#actions-menu')
  await menu.evaluate((el) =>
    el.style.setProperty('--sf-popover-max-height', '100px'),
  )
  const at = await pin(page, trigger)
  await focusQuietly(page, trigger)
  await page.keyboard.press('Enter')
  await expect(menu).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('End')
  const last = menu.getByRole('menuitem').last()
  await expect(last).toBeFocused()
  // The focused item is inside the menu's visible part, and the page has not moved.
  const inside = await last.evaluate((el) => {
    const box = el.getBoundingClientRect()
    const panel = el.closest('[popover]')!.getBoundingClientRect()
    return box.top >= panel.top - 1 && box.bottom <= panel.bottom + 1
  })
  expect(inside).toBe(true)
  expect(await menu.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  expect(await scrolled(page)).toBe(at)
})

test('R-84: Escape in a popover under a fixed bar gives focus back without moving the page', async ({
  page,
}) => {
  await loadPopovers(page)
  const trigger = '#filter-popover-trigger'
  const panel = page.locator('#filter-popover')
  const at = await pin(page, trigger)
  await focusQuietly(page, trigger)
  await page.keyboard.press('Enter')
  await expect(panel).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(page.locator(trigger)).toBeFocused()
  expect(await scrolled(page)).toBe(at)
})

test('R-84: a date field under a fixed bar: opening the calendar and moving through it keeps the page', async ({
  page,
}, info) => {
  // On phones the calendar is in a sheet, a modal dialog: the scroll lock holds the page while it
  // is open (scrollY reads 0 there), so the page is compared once it has closed.
  const sheet = info.project.name.startsWith('mobile-')
  await page.goto('/date-field/')
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
  await expect(page.locator('[data-sf-date]:not([data-enhanced])')).toHaveCount(
    0,
  )
  const button = page.locator('.sf-date:has(> #start) .sf-date__button')
  const at = await pin(page, '.sf-date:has(> #start)')
  await button.click()
  const panel = page.locator(
    '.sf-date:has(> #start) :is(.sf-date__popover, .sf-date__sheet):has(.sf-calendar)',
  )
  await expect(panel).toBeVisible()
  await expect(panel.locator('[data-day]:focus')).toHaveCount(1)
  if (!sheet) expect(await scrolled(page)).toBe(at)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  if (!sheet) expect(await scrolled(page)).toBe(at)
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  expect(await scrolled(page)).toBe(at)
})
