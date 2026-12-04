import { expect, test } from '@playwright/test'

// R-118 and R-121 after Next.js's CSS build: a tinted tag with its dot, and a solid count whose
// label is read but not seen.

test('the tag and the count survive the CSS build', async ({ page }) => {
  await page.goto('/tag')
  const tag = page.locator('#tag')
  const [ground, surface] = await tag.evaluate((el) => {
    const probe = document.createElement('i')
    probe.style.color = 'var(--sf-color-surface)'
    el.append(probe)
    const result = [
      getComputedStyle(el).backgroundColor,
      getComputedStyle(probe).color,
    ]
    probe.remove()
    return result
  })
  // Tinted: not the plain surface, and not lost to the build.
  expect(ground).not.toBe('rgba(0, 0, 0, 0)')
  expect(ground).not.toBe(surface)
  await expect(tag.locator('.sf-tag__dot')).toHaveCSS('border-radius', '50%')

  await expect(
    page.getByRole('heading', { name: 'Needs attention 7 accounts' }),
  ).toBeVisible()
  const label = page.locator('#count .sf-count__label')
  expect((await label.boundingBox())!.width).toBeLessThanOrEqual(1)
  await expect(page.locator('#count')).toHaveCSS(
    'font-variant-numeric',
    'tabular-nums',
  )
})
