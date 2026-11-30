import { expect, test, type Page } from '@playwright/test'

// R-41 after Next.js's CSS build. It replaces a bare `light-dark()` with variables of its own, which
// are missing unless its CSS sets `color-scheme`: the colours became transparent. No CSS here sets
// it, so the build cannot help.

const surface = (page: Page) =>
  page.evaluate(() => {
    document.body.style.backgroundColor = 'var(--sf-color-surface)'
    return getComputedStyle(document.body).backgroundColor
  })

for (const [device, scheme, expected] of [
  ['light', 'dark', 'rgb(24, 24, 27)'],
  ['dark', 'light', 'rgb(255, 255, 255)'],
] as const) {
  test(`color-scheme ${scheme} on a ${device} device`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: device })
    await page.goto('/plain')
    await page.evaluate((value) => {
      document.documentElement.style.colorScheme = value
    }, scheme)
    expect(await surface(page)).toBe(expected)
  })
}

test('a page that sets no color-scheme is light on a dark device, and the kit sets none', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/plain')
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    ),
  ).toBe('normal')
  expect(await surface(page)).toBe('rgb(255, 255, 255)')
})
