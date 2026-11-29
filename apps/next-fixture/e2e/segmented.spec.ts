import { expect, test } from '@playwright/test'

// Segmented in a server component, and SegmentedLinks with next/link (R-36, R-40).

test('SegmentedLinks navigates with next/link, without a page load', async ({
  page,
}) => {
  await page.goto('/segmented')
  await expect(page.locator('#view')).toHaveText('list')
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => Object.assign(window, { kept: true }))
  await page.getByRole('link', { name: 'Board' }).click()
  await expect(page.locator('#view')).toHaveText('board')
  await expect(page).toHaveURL(/\?view=board$/)
  await expect(page.getByRole('link', { name: 'Board' })).toHaveAttribute(
    'aria-current',
    'true',
  )
  expect(await page.evaluate(() => 'kept' in window)).toBe(true)
})

test("the fade survives Next.js's CSS build", async ({ page }) => {
  // A minifier that folds the timeline into `animation` would lose the fade.
  await page.setViewportSize({ width: 320, height: 600 })
  await page.goto('/segmented')
  const row = page.locator('[role="radiogroup"] .sf-segmented__row')
  await row.evaluate((el) => {
    el.style.width = '60px'
  })
  await expect
    .poll(() =>
      row.evaluate((el) =>
        parseFloat(
          getComputedStyle(el).getPropertyValue('--sf-segmented-fade-end'),
        ),
      ),
    )
    .toBeGreaterThan(0)
})
