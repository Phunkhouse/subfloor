import { expect, test } from '@playwright/test'

// A controlled confirm step that nothing closes while its work runs (R-81), with focus on its
// `data-autofocus` button (R-83), in production and in Strict Mode.

test('while busy, Escape and the backdrop leave it open and report nothing; then it closes', async ({
  page,
}) => {
  await page.goto('/dialog-busy')
  const dialog = page.locator('#confirm')
  await expect(page.locator('#open')).toBeEnabled()
  // Hydrated: the click reaches React.
  await expect
    .poll(async () => {
      await page.locator('#open').click()
      return dialog.evaluate((el: HTMLDialogElement) => el.open)
    })
    .toBe(true)
  await expect(page.locator('#confirm-delete')).toBeFocused()
  await expect(dialog.locator('.sf-dialog__close')).toHaveCount(0)

  await page.locator('#confirm-delete').click()
  await expect(dialog).toHaveAttribute('data-dismiss', 'off')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.mouse.click(5, 5)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  expect(await dialog.evaluate((el: HTMLDialogElement) => el.open)).toBe(true)
  await expect(page.locator('#state')).toHaveText('open')
  await expect(page.locator('#calls')).toHaveText('none')

  await page.evaluate(() => window.finish?.())
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#state')).toHaveText('closed')
  await expect(page.locator('#calls')).toHaveText('none')
})
