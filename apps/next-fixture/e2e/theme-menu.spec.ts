import { expect, test } from '@playwright/test'

// The theme menu in Next.js (R-77, R-79): the stored choice is on <html> before React hydrates,
// hydrating keeps it without an error, and a choice is stored and marked. Also in Strict Mode.

test('a stored choice is applied before hydration, and React keeps it', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    localStorage.setItem('sf-theme', 'dark')
    document.addEventListener('DOMContentLoaded', () => {
      Object.assign(window, {
        early: document.documentElement.getAttribute('data-theme'),
      })
    })
  })
  await page.goto('/theme-menu')
  expect(await page.evaluate(() => (window as { early?: string }).early)).toBe(
    'dark',
  )
  const trigger = page.getByRole('button', { name: 'Theme' })
  await expect(trigger.locator('[data-choice="dark"]')).toBeVisible()
  await expect(trigger.locator('[data-choice="system"]')).toBeHidden()

  await trigger.click()
  await expect(
    page.getByRole('menuitemradio', { name: 'Dark' }),
  ).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('menuitemradio', { name: 'Light' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => localStorage.getItem('sf-theme'))).toBe(
    'light',
  )
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    ),
  ).toBe('light')
  await trigger.click()
  await expect(
    page.getByRole('menuitemradio', { name: 'Light' }),
  ).toHaveAttribute('aria-checked', 'true')
  expect(errors).toEqual([])
})
