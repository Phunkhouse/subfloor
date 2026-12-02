import { expect, test, type Page } from '@playwright/test'

// R-85 (SUB-40): the page chooses where focus goes once a dialog has closed. `sf:closed` comes when
// the page can take focus again, with the reason and the opener; cancelling it keeps the core from
// giving focus back. Without that, focus goes back to the opener (R-07).

/** Records the `sf:closed` events of a dialog. */
const record = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el) => {
    const w = window as unknown as { closings: string[] }
    w.closings = []
    el.addEventListener('sf:closed', (event) => {
      const { reason, opener } = (event as CustomEvent).detail
      // It comes once the dialog is no longer modal, so the page can take focus.
      const modal = el.matches(':modal') ? ' still modal' : ''
      w.closings.push(
        `${reason} ${opener?.dataset.order ?? opener?.id ?? 'none'}${modal}`,
      )
    })
  })

const closed = (page: Page) =>
  page.evaluate(() => (window as unknown as { closings: string[] }).closings)

test('R-85: sf:closed comes once it has closed, with the reason and the opener; by default focus goes back', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#demo-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await record(page, 'demo-modal')
  await page.locator('#open-modal').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#open-modal')).toBeFocused()
  expect(await closed(page)).toEqual(['escape open-modal'])
})

test('R-85: cancelled, focus goes where the page puts it (Astro, plain script)', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#cancel-order')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await record(page, 'cancel-order')
  const first = page.locator('[data-order="Order 201"]')

  // Kept: the default, back on its button.
  await first.click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.locator('#cancel-order-keep').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(first).toBeFocused()

  // Cancelled: its item is gone, and focus is on the heading.
  await first.click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.locator('#cancel-order-confirm').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(first).toHaveCount(0)
  await expect(page.locator('#orders-title')).toBeFocused()
  expect(await closed(page)).toEqual(['button Order 201', 'button Order 201'])
})

test('R-85: React returnFocus: a function that finds the heading, or null for the default', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#react-orders-modal')
  const first = page.locator('[data-order="Order 101"]')
  // Hydrated: the click reaches React.
  await expect
    .poll(async () => {
      await first.click()
      return dialog.getAttribute('data-state')
    })
    .toBe('open')
  await page.locator('#react-orders-keep').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(first).toBeFocused()

  await first.click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.locator('#react-orders-confirm').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(first).toHaveCount(0)
  await expect(page.locator('#react-orders-title')).toBeFocused()
})

test('R-85: with no listener and the opener gone, nothing fails and the dialog closes', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#demo-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await record(page, 'demo-modal')
  await page.locator('#open-modal').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.locator('#open-modal').evaluate((el) => el.remove())
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await closed(page)).toEqual(['escape none'])
})

test('R-85: a returnFocus target that cannot take focus leaves the default in place', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#react-orders-modal')
  const first = page.locator('[data-order="Order 101"]')
  await expect
    .poll(async () => {
      await first.click()
      return dialog.getAttribute('data-state')
    })
    .toBe('open')
  // The heading can no longer take focus; a listener added after React's sees what it decided.
  await page.locator('#react-orders-title').evaluate((el) => {
    el.removeAttribute('tabindex')
    const w = window as unknown as { prevented: boolean[] }
    w.prevented = []
    el.closest('section')!
      .querySelector('dialog')!
      .addEventListener('sf:closed', (event) =>
        w.prevented.push(event.defaultPrevented),
      )
  })
  await page.locator('#react-orders-confirm').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-orders-title')).not.toBeFocused()
  expect(
    await page.evaluate(
      () => (window as unknown as { prevented: boolean[] }).prevented,
    ),
  ).toEqual([false])
})
