import { expect, test } from '@playwright/test'

// R-118, R-121 and R-128 after Next.js's CSS build: a tinted tag with its dot and an edge that
// takes no room, and a solid count whose label is read but not seen.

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
  // The edge is an outline inside the box, not a border around it.
  for (const which of [tag, page.locator('#count')]) {
    await expect(which).toHaveCSS('border-top-width', '0px')
    await expect(which).toHaveCSS('outline-offset', '-1px')
  }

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
