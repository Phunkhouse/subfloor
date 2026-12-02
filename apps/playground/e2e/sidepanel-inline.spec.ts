import { expect, test, type Locator, type Page } from '@playwright/test'

// SUB-47: a sidepanel beside a list (R-90 to R-93), on `/sidepanel/beside/`. It opens beside the
// list from 768px wide and as a bottom sheet below that.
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

/** Records every sf:open-change of a dialog in `window.changes`. */
async function recordChanges(page: Page, selector = panel) {
  await page.locator(selector).evaluate((el) => {
    const w = window as unknown as { changes: string[] }
    w.changes = []
    el.addEventListener('sf:open-change', (event) => {
      const { open, reason } = (event as CustomEvent).detail
      w.changes.push(reason ? `${open} ${reason}` : String(open))
    })
  })
}

const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { changes: string[] }).changes)

const isModal = (dialog: Locator) =>
  dialog.evaluate((el) => el.matches(':modal'))

const locked = (page: Page) =>
  page.evaluate(() =>
    document.documentElement.hasAttribute('data-sf-scroll-lock'),
  )

async function open(page: Page, trigger = '#order-2') {
  await page.locator(trigger).click()
  const dialog = page.locator(panel)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  return dialog
}

test('R-90: on a wide screen it opens beside the list, which stays usable', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  await expect(dialog).toHaveAttribute('data-mode', 'inline')
  expect(await isModal(dialog)).toBe(false)
  expect(await locked(page)).toBe(false)
  await expect(page.locator('#item-shown')).toHaveText('Order 2')

  // Beside the list, not over it.
  const list = (await page.locator('.beside-list').first().boundingBox())!
  const box = (await dialog.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(list.x + list.width)

  // The list can be pressed, and another order chosen, while it is open.
  await page.locator('#list-count').click()
  await page.locator('#list-count').click()
  await expect(page.locator('#list-count-value')).toHaveText('2')
  await page.locator('#order-3').click()
  await expect(page.locator('#item-shown')).toHaveText('Order 3')
  await expect(dialog).toHaveAttribute('data-state', 'open')

  // And the page scrolls: a locked page pins the body, and then cannot. By script, as mobile
  // WebKit in Playwright has no mouse wheel.
  await page.evaluate(() => scrollBy(0, 300))
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
})

test('R-90: on a phone it is a modal sheet from the bottom', async ({
  page,
}) => {
  await page.setViewportSize(PHONE)
  await load(page)
  const dialog = await open(page)
  await expect(dialog).toHaveAttribute('data-mode', 'modal')
  expect(await isModal(dialog)).toBe(true)
  expect(await locked(page)).toBe(true)
  await expect
    .poll(async () => {
      const box = (await dialog.boundingBox())!
      return Math.round(box.y + box.height)
    })
    .toBe(PHONE.height)
})

test('R-91: Escape and the close button close it; a press beside it does not', async ({
  page,
}) => {
  await load(page)
  await recordChanges(page)
  const dialog = await open(page)
  await page.locator('main h1').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')

  await page.locator('#item-note').focus()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')

  await open(page)
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual([
    'true',
    'false escape',
    'true',
    'false button',
  ])
})

test('R-91: Escape with focus on the list leaves it open', async ({ page }) => {
  await load(page)
  const dialog = await open(page)
  await page.locator('#list-count').focus()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'open')
})

test('R-92: focus moves in on opening and back to the last order chosen on closing', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  await expect
    .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#order-2')).toBeFocused()

  // Another order chosen while it is open: focus goes back to that one.
  await open(page)
  await page.locator('#order-3').click()
  await expect(page.locator('#item-shown')).toHaveText('Order 3')
  await page.locator('#item-note').focus()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#order-3')).toBeFocused()
})

test('R-92: closed while focus is on the list, focus stays where the user is (React)', async ({
  page,
}) => {
  await load(page)
  const dialog = page.locator('#react-beside')
  await page.locator('#react-order-8').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(dialog).toHaveAttribute('data-mode', 'inline')
  await expect(page.locator('#react-beside-shown')).toHaveText('Order 8')

  const closer = page.locator('#react-close-from-list')
  await closer.focus()
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(closer).toBeFocused()

  // Closed from inside, focus goes back to the order. By keyboard: WebKit does not focus a clicked
  // button, and the opener is the focused element.
  await page.locator('#react-order-9').focus()
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.locator('#react-beside-note').focus()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-order-9')).toBeFocused()
  // `open` opened and closed it, except for Escape: only the user's change is reported (R-04).
  await expect(page.locator('#react-beside-log')).toHaveText('false escape')
})

test('R-93: crossing the query while open switches form and keeps it open, with focus', async ({
  page,
}) => {
  await load(page)
  await recordChanges(page)
  const dialog = await open(page)
  const note = page.locator('#item-note')
  await note.focus()

  await page.setViewportSize(PHONE)
  await expect(dialog).toHaveAttribute('data-mode', 'modal')
  expect(await isModal(dialog)).toBe(true)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(note).toBeFocused()
  expect(await locked(page)).toBe(true)

  await page.setViewportSize(WIDE)
  await expect(dialog).toHaveAttribute('data-mode', 'inline')
  expect(await isModal(dialog)).toBe(false)
  await expect(note).toBeFocused()
  expect(await locked(page)).toBe(false)
  expect(await changes(page)).toEqual(['true'])

  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('R-90: it opens in its modal form at any width', async ({ page }) => {
    await page.goto('/sidepanel/beside/')
    test.skip(
      !(await page.evaluate(() => 'command' in HTMLButtonElement.prototype)),
      'no Invoker Commands in this browser',
    )
    await page.locator('#order-1').click()
    const dialog = page.locator(panel)
    await expect(dialog).toBeVisible()
    expect(await isModal(dialog)).toBe(true)
  })
})
