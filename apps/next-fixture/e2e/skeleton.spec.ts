import { expect, test } from '@playwright/test'

// R-110 to R-112 after Next.js's CSS build: a line keeps the height of its text, the shapes pulse,
// and stand still under reduced motion.

test('the skeleton survives the CSS build', async ({ page }) => {
  await page.goto('/skeleton')
  const skeleton = page.locator('#skeleton')
  await expect(skeleton).toHaveAttribute('aria-busy', 'true')
  await expect(skeleton).toMatchAriaSnapshot(`- status: Loading the order…`)

  const line = page.locator('#line')
  expect((await line.boundingBox())!.height).toBeCloseTo(
    (await page.locator('#text').boundingBox())!.height,
    0,
  )
  const avatar = page.locator('#avatar')
  await expect(avatar).toHaveCSS('width', '40px')
  await expect(avatar).toHaveCSS('border-radius', '999px')
  await expect(avatar).toHaveCSS('animation-name', 'sf-skeleton-pulse')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(avatar).toHaveCSS('animation-name', 'none')
})
