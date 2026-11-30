import { expect, test } from '@playwright/test'

// The playground's own header (SUB-8): the inline links on wider screens, the kit's mobile nav on
// phones, closed by its closeAt when the window grows.
const menu = '#site-menu'

test.describe('phone width', () => {
  test.use({ viewport: { width: 390, height: 800 } })

  test('the header has a Menu button, and the menu lists the pages with the current one marked', async ({
    page,
  }) => {
    await page.goto('/modal/')
    // data-state appears once the core's script has picked the menu up.
    await page.waitForFunction(
      () => !!document.querySelector('#site-menu[data-state]'),
    )
    await expect(page.locator('.site-links')).toBeHidden()
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    const dialog = page.locator(menu)
    await expect(dialog).toHaveAttribute('data-state', 'open')
    await expect(
      dialog.getByRole('link', { name: 'Modal', exact: true }),
    ).toHaveAttribute('aria-current', 'page')
    await dialog.getByRole('link', { name: 'Sidepanel and Sheet' }).click()
    await expect(page).toHaveURL(/\/sidepanel\/$/)
    await expect(page.locator('main h1')).toHaveText('Sidepanel and Sheet')
  })

  test('growing the window past 768px closes the menu', async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(
      () => !!document.querySelector('#site-menu[data-state]'),
    )
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    const dialog = page.locator(menu)
    await expect(dialog).toHaveAttribute('data-state', 'open')
    await page.setViewportSize({ width: 1024, height: 800 })
    await expect(dialog).toHaveAttribute('data-state', 'closed')
    await expect(page.locator('.site-links')).toBeVisible()
  })
})

test.describe('wide screen', () => {
  test.use({ viewport: { width: 1024, height: 800 } })

  test('the header shows the links inline and no Menu button', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator('.site-links')).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Menu', exact: true }),
    ).toBeHidden()
  })
})

test.describe('phone width without JavaScript', () => {
  test.use({ viewport: { width: 390, height: 800 }, javaScriptEnabled: false })

  test('the inline links show instead of the Menu button', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.site-links')).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Menu', exact: true }),
    ).toBeHidden()
  })
})

test('the logo is the favicon', async ({ page, request }) => {
  await page.goto('/modal/')
  const href = await page.locator('link[rel="icon"]').getAttribute('href')
  const response = await request.get(href!)
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toContain('image/svg+xml')
})

for (const width of [390, 768, 1023, 1024, 1280]) {
  test(`${width}px: the header stays at the top, and --sf-fixed-top covers it`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/modal/')
    await page.evaluate(async () => {
      await document.fonts.ready
      window.scrollTo(0, 600)
    })
    const header = page.locator('.site-header')
    await expect
      .poll(async () => Math.round((await header.boundingBox())!.y))
      .toBe(0)
    const room = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
    )
    expect((await header.boundingBox())!.height).toBeLessThanOrEqual(room)
  })
}

for (const path of [
  '/',
  '/modal/',
  '/sidepanel/',
  '/form-fields/',
  '/button/',
]) {
  test(`${path}: nothing is wider than a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready.then(() => true))
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320)
  })
}
