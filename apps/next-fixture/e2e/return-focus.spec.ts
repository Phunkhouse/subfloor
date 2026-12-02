import { expect, test, type Page } from '@playwright/test'

// R-85 in Next.js, in production and in Strict Mode: `returnFocus` puts focus on the heading once a
// cancelled order's button is gone; keeping it gives focus back to the button.

async function openFor(page: Page, order: string) {
  const dialog = page.locator('#confirm')
  // Hydrated: the click reaches React.
  await expect
    .poll(async () => {
      await page.locator(`#cancel-${order}`).click()
      return dialog.getAttribute('data-state')
    })
    .toBe('open')
  return dialog
}

test('cancelled: focus on the heading; kept: back on the button', async ({
  page,
}) => {
  await page.goto('/return-focus')
  let dialog = await openFor(page, 'A')
  await page.locator('#confirm-keep').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#cancel-A')).toBeFocused()

  dialog = await openFor(page, 'A')
  await page.locator('#confirm-cancel').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#cancel-A')).toHaveCount(0)
  await expect(page.locator('#heading')).toBeFocused()
})
