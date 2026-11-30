import { expect, test } from '@playwright/test'

// Search, date and suffix (R-60 to R-63) in a Next.js server component: the playground covers the
// browsers; this checks what Next.js makes of the script and the styles.
test('the clear button, date and suffix work in a server component', async ({
  page,
}) => {
  await page.goto('/fields')
  const search = page.getByRole('searchbox', { name: 'Search', exact: true })
  const clear = page.getByRole('button', { name: 'Clear', exact: true })
  await expect(clear).toBeVisible()
  const box = (await clear.boundingBox())!
  expect([box.width, box.height]).toEqual([44, 44])
  await clear.click()
  await expect(search).toHaveValue('')
  await expect(search).toBeFocused()
  await expect(clear).toBeHidden()

  expect((await page.locator('label[for="search"]').boundingBox())!.width).toBe(
    1,
  )
  expect(
    await page
      .locator('#date')
      .evaluate((el) => getComputedStyle(el).appearance),
  ).toBe('none')
  await expect(page.locator('#budget')).toHaveAccessibleDescription('Kč')
  expect((await page.locator('#budget').boundingBox())!.width).toBe(96)
})
