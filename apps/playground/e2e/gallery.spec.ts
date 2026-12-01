import { expect, test } from '@playwright/test'

// The visual overview on the home page (and on GitHub Pages): each built component opens for real.
for (const id of ['modal', 'sidepanel', 'sheet', 'mobile-nav']) {
  test(`overview: "Try it" opens the ${id}`, async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(
      () => !!document.querySelector('dialog[data-state]'),
    )
    await page.locator(`#gallery-open-${id}`).click()
    const dialog = page.locator(`#gallery-${id}`)
    await expect(dialog).toHaveAttribute('data-state', 'open')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
}

test('overview: "Try it" opens the menu', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(
    () => !!document.querySelector('#gallery-menu[data-state]'),
  )
  await page.locator('#gallery-menu-trigger').click()
  const menu = page.locator('#gallery-menu')
  await expect(menu).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})

test('overview: "Try it" shows a snackbar', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(
    () => !!document.querySelector('#gallery-menu[data-state]'),
  )
  await page.locator('#gallery-open-snackbar').click()
  await expect(page.locator('.sf-snackbar[data-state="open"]')).toBeVisible()
})

test('overview: the date field opens its calendar', async ({ page }) => {
  await page.goto('/')
  const field = page.locator('.sf-date:has(#gallery-date)')
  await expect(field).toHaveAttribute('data-enhanced', '')
  await field.locator('.sf-date__button').click()
  await field.locator('[data-day="2026-11-12"]').click()
  await expect(page.locator('#gallery-date')).toHaveValue('2026-11-12')
})

test('overview: the time field opens its lists', async ({ page }) => {
  await page.goto('/')
  const field = page.locator('.sf-time:has(#gallery-time)')
  await expect(field).toHaveAttribute('data-enhanced', '')
  await field.locator('.sf-time__button').click()
  await field.locator('[data-list="hour"] [data-value="9"]').click()
  await field.locator('[data-list="minute"] [data-value="15"]').click()
  await expect(page.locator('#gallery-time')).toHaveValue('09:15')
})

test('sheet: the line above the choices and the button name the choice', async ({
  page,
}) => {
  await page.goto('/sidepanel/')
  await page.waitForFunction(
    () => !!document.querySelector('#sheet[data-state]'),
  )
  await page.locator('#open-sheet').click()
  const sheet = page.locator('#sheet')
  await expect(sheet).toHaveAttribute('data-state', 'open')
  await sheet.getByRole('radio', { name: 'Option 5', exact: true }).check()
  await expect(sheet.locator('.picked')).toContainText('Option 5 selected')
  await sheet.getByRole('button', { name: 'Use Option 5' }).click()
  await expect(sheet).toHaveAttribute('data-state', 'closed')
})
