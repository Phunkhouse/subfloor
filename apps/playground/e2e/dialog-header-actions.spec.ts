import { expect, test, type Locator, type Page } from '@playwright/test'

// SUB-46: actions in a dialog's header, between the title and the close button (R-94, R-95), on
// the order panel of `/sidepanel/beside/`: beside the list when wide, a modal sheet on a phone.
// R-96 (no swipe from an action) is in swipe.spec.ts.
const WIDE = { width: 1000, height: 800 }
const PHONE = { width: 390, height: 800 }
test.use({ viewport: WIDE })

const panel = '#item-panel'

async function load(page: Page) {
  await page.goto('/sidepanel/beside/')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('dialog[data-sf-dialog]')].every((d) =>
      d.hasAttribute('data-state'),
    ),
  )
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
}

async function open(page: Page) {
  await page.locator('#order-2').click()
  const dialog = page.locator(panel)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  return dialog
}

const boxOf = async (part: Locator) => (await part.boundingBox())!

test('R-94: the actions sit between the title and the close button, at the ×’s size', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const header = dialog.locator('.sf-dialog__header')
  expect(
    await header.evaluate((el) =>
      [...el.children].map((child) => child.className),
    ),
  ).toEqual(['sf-dialog__title', 'sf-dialog__actions', 'sf-dialog__close-form'])

  const title = await boxOf(header.locator('.sf-dialog__title'))
  const actions = await boxOf(header.locator('.sf-dialog__actions'))
  const close = await boxOf(header.locator('.sf-dialog__close'))
  expect(actions.x).toBeGreaterThanOrEqual(title.x + title.width)
  expect(close.x).toBeGreaterThanOrEqual(actions.x + actions.width)
  for (const id of ['#item-prev', '#item-next']) {
    const button = await boxOf(page.locator(id))
    expect(Math.round(button.width)).toBe(Math.round(close.width))
    expect(Math.round(button.height)).toBe(Math.round(close.height))
    expect(button.height).toBeGreaterThanOrEqual(44)
  }
  await expect(page.locator('#item-position')).toHaveText('2 of 3')

  // A long title wraps; the actions and the × keep their place on the right.
  await header
    .locator('.sf-dialog__title')
    .evaluate(
      (el) =>
        (el.textContent =
          'An order with a very long name that cannot fit on one line'),
    )
  const longTitle = await boxOf(header.locator('.sf-dialog__title'))
  const closeNow = await boxOf(header.locator('.sf-dialog__close'))
  expect(longTitle.height).toBeGreaterThan(title.height)
  expect(Math.round(closeNow.x + closeNow.width)).toBe(
    Math.round(close.x + close.width),
  )

  // Right to left: the × is first from the right edge, mirrored.
  await dialog.evaluate((el) => el.setAttribute('dir', 'rtl'))
  const rtlClose = await boxOf(header.locator('.sf-dialog__close'))
  const rtlActions = await boxOf(header.locator('.sf-dialog__actions'))
  expect(rtlClose.x + rtlClose.width).toBeLessThanOrEqual(rtlActions.x)
})

test('R-95: actions work by keyboard between the title and the ×, and do not close it', async ({
  page,
  browserName,
}) => {
  await load(page)
  // Opened by keyboard: focus moves in to the first control, the first action.
  await page.locator('#order-2').focus()
  await page.keyboard.press('Enter')
  const dialog = page.locator(panel)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#item-prev')).toBeFocused()

  // WebKit's Tab skips buttons, as Safari's does by default; Option+Tab reaches them.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await page.keyboard.press(tab)
  await expect(page.locator('#item-next')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#item-shown')).toHaveText('Order 3')
  await expect(page.locator('#item-position')).toHaveText('3 of 3')
  await page.keyboard.press(
    browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab',
  )
  await expect(page.locator('#item-prev')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.locator('#item-shown')).toHaveText('Order 2')
  await page.keyboard.press(tab)
  await page.keyboard.press(tab)
  await expect(dialog.locator('.sf-dialog__close')).toBeFocused()
  await expect(dialog).toHaveAttribute('data-state', 'open')

  // And by press.
  await page.locator('#item-prev').click()
  await expect(page.locator('#item-shown')).toHaveText('Order 1')
  await expect(dialog).toHaveAttribute('data-state', 'open')
})

test('R-95: in the modal form on a phone, the first action takes focus, and a tap works', async ({
  page,
}) => {
  await page.setViewportSize(PHONE)
  await load(page)
  const dialog = await open(page)
  await expect(dialog).toHaveAttribute('data-mode', 'modal')
  await expect(page.locator('#item-prev')).toBeFocused()
  await page.locator('#item-next').click()
  await expect(page.locator('#item-shown')).toHaveText('Order 3')
  await expect(dialog).toHaveAttribute('data-state', 'open')
})

test('R-94: React renders headerActions in the same place', async ({
  page,
}) => {
  await load(page)
  await page.locator('#react-order-7').click()
  const dialog = page.locator('#react-beside')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  const actions = dialog.locator('.sf-dialog__header > .sf-dialog__actions')
  await expect(actions.locator('#react-position')).toHaveText('1 of 3')
  await actions.locator('#react-next').click()
  await expect(page.locator('#react-beside-shown')).toHaveText('Order 8')
  await expect(actions.locator('#react-position')).toHaveText('2 of 3')
  await expect(dialog).toHaveAttribute('data-state', 'open')
})

test('R-94: a dialog without actions has no actions part', async ({ page }) => {
  await page.goto('/modal/')
  await expect(page.locator('#demo-modal .sf-dialog__actions')).toHaveCount(0)
})
