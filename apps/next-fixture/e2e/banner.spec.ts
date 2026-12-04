import { expect, test } from '@playwright/test'

// R-114, R-115 and R-117 after Next.js's CSS build: a named banner with its tint and bar, and a
// problem note with its mark.

test('the banner and the note survive the CSS build', async ({ page }) => {
  await page.goto('/banner')
  const banner = page.getByRole('group', { name: 'The order was not sent' })
  await expect(banner).toHaveId('banner')
  await expect(banner).toHaveCSS('border-left-width', '4px')
  const [ground, surface] = await banner.evaluate((el) => {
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

  const note = page.locator('#note')
  expect(
    await note.evaluate((el) => getComputedStyle(el, '::before').content),
  ).toContain('!')
})
