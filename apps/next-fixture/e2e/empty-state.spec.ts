import { expect, test } from '@playwright/test'

// R-123 and R-124 after Next.js's CSS build: a dashed box, the picture beside the words with room
// and above them without, and the centred column.

test('the empty state survives the CSS build', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 })
  await page.goto('/empty-state')
  const wide = page.locator('#wide')
  await expect(wide).toHaveCSS('border-top-style', 'dashed')
  await expect(
    wide.getByRole('heading', { level: 2, name: 'All clear' }),
  ).toBeVisible()
  const box = async (selector: string) =>
    (await page.locator(selector).boundingBox())!
  const art = await box('#wide .sf-empty-state__art')
  const text = await box('#wide .sf-empty-state__text')
  expect(art.x + art.width).toBeLessThanOrEqual(text.x)
  expect(art.width).toBeCloseTo(128, 0)

  const above = await box('#narrow .sf-empty-state__art')
  const under = await box('#narrow .sf-empty-state__text')
  expect(above.y + above.height).toBeLessThanOrEqual(under.y)

  await expect(page.locator('#center')).toHaveCSS('flex-direction', 'column')
  await expect(page.locator('#center')).toHaveCSS('text-align', 'center')
})
