import { expect, test } from '@playwright/test'

// R-90 to R-92 in Next.js, in production and in Strict Mode: `inlineAt` opens the sidepanel beside
// its list, the list stays usable, and Escape gives focus back to the item.
test.use({ viewport: { width: 1000, height: 700 } })

test('it opens beside the list, the list stays usable, and Escape closes it', async ({
  page,
}) => {
  await page.goto('/beside')
  const dialog = page.locator('#beside')
  // Hydrated: the click reaches React.
  await expect
    .poll(async () => {
      await page.locator('#item-A').click()
      return dialog.getAttribute('data-state')
    })
    .toBe('open')
  await expect(dialog).toHaveAttribute('data-mode', 'inline')
  expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(false)

  await page.locator('#item-B').click()
  await expect(page.locator('#beside-shown')).toHaveText('B')
  await expect(dialog).toHaveAttribute('data-state', 'open')

  await dialog.getByRole('button', { name: 'Close' }).focus()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#item-B')).toBeFocused()
})
