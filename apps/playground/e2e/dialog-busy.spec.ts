import { expect, test, type Locator, type Page } from '@playwright/test'

// Closing blocked while work runs (R-81), the close button that says so (R-82), and where focus
// starts (R-83). The swipe: swipe.spec.ts. React with a controlled `open` in Next.js, also in
// Strict Mode: apps/next-fixture/e2e/dialog-busy.spec.ts.

/** Opens a dialog by its button and records its `sf:open-change` events. */
async function open(page: Page, trigger: string, id: string) {
  const dialog = page.locator(`#${id}`)
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await dialog.evaluate((el) => {
    const w = window as unknown as { changes: string[] }
    w.changes = []
    el.addEventListener('sf:open-change', (event) => {
      const { open, reason } = (event as CustomEvent).detail
      w.changes.push(reason ? `${open} ${reason}` : String(open))
    })
  })
  await page.locator(trigger).click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  return dialog
}

const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { changes: string[] }).changes)

const isOpen = (dialog: Locator) =>
  dialog.evaluate((el: HTMLDialogElement) => el.open && el.matches(':modal'))

/** A press on the backdrop, beside the dialog's box. */
async function pressBackdrop(page: Page, dialog: Locator) {
  const box = (await dialog.boundingBox())!
  const x = box.x > 12 ? 6 : box.x + box.width / 2
  const y = box.x > 12 ? box.y + box.height / 2 : 6
  await page.mouse.click(x, y)
}

test('R-81: while blocked, Escape, the backdrop, × and a dialog form leave it open and report nothing', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = await open(page, '#open-modal', 'demo-modal')
  await dialog.evaluate((el) => (el.dataset.dismiss = 'off'))

  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await pressBackdrop(page, dialog)
  // `force`: Playwright waits for an `aria-disabled` button to be enabled; a user can press it.
  await dialog.locator('.sf-dialog__close').click({ force: true })
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  expect(await isOpen(dialog)).toBe(true)
  await expect(page.locator('html')).toHaveAttribute(
    'data-sf-scroll-lock',
    /.*/,
  )
  expect(await changes(page)).toEqual(['true'])

  // Allowed again: Escape closes it as before.
  await dialog.evaluate((el) => delete el.dataset.dismiss)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual(['true', 'false escape'])
  await expect(page.locator('#open-modal')).toBeFocused()
})

test('R-81: a dialog the browser closes anyway opens again', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = await open(page, '#open-modal', 'demo-modal')
  await dialog.evaluate((el) => (el.dataset.dismiss = 'off'))
  // As a second Escape in Chromium or a phone's back gesture does: no `cancel` to refuse.
  await dialog.evaluate((el: HTMLDialogElement) => el.close())
  await expect.poll(() => isOpen(dialog)).toBe(true)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(page.locator('html')).toHaveAttribute(
    'data-sf-scroll-lock',
    /.*/,
  )
  expect(await changes(page)).toEqual(['true'])
})

test('R-81: a command="close" button does nothing while blocked', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = await open(page, '#open-busy-modal', 'busy-modal')
  await dialog.evaluate((el) => (el.dataset.dismiss = 'off'))
  await page.locator('#busy-cancel').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  expect(await changes(page)).toEqual(['true'])
})

test('R-81, R-83: the demo confirm step: focus on Delete, nothing closes it while it works, then it closes', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as {
      sfDemoWork: () => Promise<void>
      finish: () => void
    }
    w.sfDemoWork = () => new Promise<void>((done) => (w.finish = done))
  })
  await page.goto('/modal/')
  const dialog = await open(page, '#open-busy-modal', 'busy-modal')
  await expect(page.locator('#busy-confirm')).toBeFocused()
  await expect(dialog.locator('.sf-dialog__close')).toHaveCount(0)

  await page.locator('#busy-confirm').click()
  await expect(dialog).toHaveAttribute('data-dismiss', 'off')
  await expect(page.locator('#busy-cancel')).toBeDisabled()
  await page.keyboard.press('Escape')
  await pressBackdrop(page, dialog)
  await expect(dialog).toHaveAttribute('data-state', 'open')

  // The demo calls close() while still blocked: code may always close it.
  await page.evaluate(() =>
    (window as unknown as { finish: () => void }).finish(),
  )
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual(['true', 'false api'])
  await expect(dialog).not.toHaveAttribute('data-dismiss', /.*/)
})

test('R-82: the close button is marked and dimmed while blocked, and keeps its place and focus', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = await open(page, '#open-modal', 'demo-modal')
  const close = dialog.locator('.sf-dialog__close')
  // Measured once it has stopped moving in.
  await dialog.evaluate((el) =>
    Promise.allSettled(
      el.getAnimations({ subtree: true }).map((a) => a.finished),
    ),
  )
  await close.focus()
  const before = await close.boundingBox()
  const look = () =>
    close.evaluate((el) => Number(getComputedStyle(el).opacity))
  expect(await look()).toBe(1)

  await dialog.evaluate((el) => (el.dataset.dismiss = 'off'))
  await expect(close).toHaveAttribute('aria-disabled', 'true')
  expect(await look()).toBeLessThan(1)
  await expect(close).toBeFocused()
  expect(await close.boundingBox()).toEqual(before)
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveAttribute('data-state', 'open')

  await dialog.evaluate((el) => delete el.dataset.dismiss)
  await expect(close).not.toHaveAttribute('aria-disabled', /.*/)
  expect(await look()).toBe(1)
})

test('R-81 to R-83: the React confirm step, controlled by open', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as unknown as {
      sfDemoWork: () => Promise<void>
      finish: () => void
    }
    w.sfDemoWork = () => new Promise<void>((done) => (w.finish = done))
  })
  await page.goto('/modal/')
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  const dialog = page.locator('#react-confirm')
  await page.locator('#react-open-confirm').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#react-confirm-delete')).toBeFocused()
  await expect(dialog.locator('.sf-dialog__close')).toHaveCount(0)

  await page.locator('#react-confirm-delete').click()
  await expect(dialog).toHaveAttribute('data-dismiss', 'off')
  await page.keyboard.press('Escape')
  await pressBackdrop(page, dialog)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#react-confirm-log')).toHaveText('none')

  await page.evaluate(() =>
    (window as unknown as { finish: () => void }).finish(),
  )
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-confirm-log')).toHaveText('done')

  // Not busy: Escape closes it, and the parent hears it.
  await page.locator('#react-open-confirm').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-confirm-log')).toHaveText(
    'done, false escape',
  )
})

/** The element that has focus, named so a failure says which. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement
    return el?.id || el?.className || el?.tagName
  })

test("R-83: React's autoFocus works where it is in the server's HTML, not where React adds it on open", async ({
  page,
}) => {
  await page.goto('/modal/')
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)

  // Server-rendered: React writes a real `autofocus` attribute, which the browser honours.
  await page.locator('#react-open-autofocus').click()
  await expect(page.locator('#react-autofocus')).toHaveAttribute(
    'data-state',
    'open',
  )
  await expect.poll(() => focused(page)).toBe('react-autofocus-input')
  await page.keyboard.press('Escape')
  await expect(page.locator('#react-autofocus')).toHaveAttribute(
    'data-state',
    'closed',
  )

  // Added on open: React focuses it while the dialog is still closed, so the first control wins.
  await page.locator('#react-open-late').click()
  await expect(page.locator('#react-late')).toHaveAttribute(
    'data-state',
    'open',
  )
  await expect(page.locator('#react-late-input')).toBeVisible()
  await expect.poll(() => focused(page)).toBe('sf-dialog__close')
})

test('R-82: a close button React adds while closing is blocked is marked too', async ({
  page,
}) => {
  await page.goto('/react/')
  const dialog = page.locator('#react-blocked')
  await expect
    .poll(async () => {
      await page.locator('#react-open-blocked').click()
      return dialog.getAttribute('data-state')
    })
    .toBe('open')
  await expect(dialog.locator('.sf-dialog__close')).toHaveCount(0)
  await page.locator('#react-blocked-add').click()
  const close = dialog.locator('.sf-dialog__close')
  await expect(close).toHaveAttribute('aria-disabled', 'true')
  await close.click({ force: true })
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.locator('#react-blocked-done').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
})
