import { expect, test } from '@playwright/test'

// O-07 (SUB-5): R-11 and R-14 with the Next.js router, in production and in Strict Mode. A link in
// `MobileNav`, rendered by `next/link`, closes the menu once with `navigate`; the new page starts
// at the top, and focus is back on the toggle.

test('a next/link in the menu: one navigate close, the page at the top, focus on the toggle', async ({
  page,
}) => {
  await page.goto('/mobile-nav')
  const menu = page.locator('#site-nav')
  const toggle = page.locator('#nav-toggle')
  // Far down the page first.
  await page.evaluate(() => window.scrollTo(0, 1500))
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(1000)
  // Hydrated: the menu reports what it does.
  await expect
    .poll(async () => {
      await toggle.click()
      return menu.getAttribute('data-state')
    })
    .toBe('open')
  await expect(page.locator('#nav-log li').last()).toHaveText('true')

  await menu.getByRole('link', { name: 'Next page' }).click()
  await expect(page).toHaveURL(/\/mobile-nav\/next$/)
  await expect(page.getByRole('heading', { name: 'Next page' })).toBeVisible()
  await expect(menu).toHaveAttribute('data-state', 'closed')
  await expect(toggle).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  // Once, with its reason; nothing after it.
  await expect(page.locator('#nav-log li').last()).toHaveText('false navigate')
  const log = await page.locator('#nav-log li').allTextContents()
  expect(log.filter((entry) => entry.startsWith('false'))).toEqual([
    'false navigate',
  ])
  // The menu, closed, marks the page it is on.
  await expect(menu.locator('a[href="/mobile-nav/next"]')).toHaveAttribute(
    'aria-current',
    'page',
  )
})
