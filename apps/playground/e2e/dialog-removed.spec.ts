import { expect, test, type Page } from '@playwright/test'

// R-97 (SUB-48): a dialog removed while open, as when a route closes Santana's panel. Focus goes
// back only if it was lost: to `returnFocus` when set, else to the opener. Focus the page has put
// somewhere else stays there. The same for a sidepanel beside the page.

async function load(page: Page) {
  await page.goto('/react/')
  await expect(
    page.getByRole('region', { name: 'Removed while open' }),
  ).toHaveAttribute('data-hydrated', '')
}

async function open(page: Page, opener: string) {
  await page.locator(opener).click()
  const dialog = page.locator('#rm-dialog')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  // Focus has moved in.
  await expect
    .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true)
  return dialog
}

const unlocked = (page: Page) =>
  expect(page.locator('html')).not.toHaveAttribute('data-sf-scroll-lock')

for (const { name, opener } of [
  { name: 'a modal', opener: '#rm-open-modal' },
  { name: 'a sidepanel beside the page', opener: '#rm-open-beside' },
]) {
  test(`R-97: ${name} removed while focus is in it gives focus back to its opener`, async ({
    page,
  }) => {
    await load(page)
    await open(page, opener)
    await page.locator('#rm-remove').click()
    await expect(page.locator('#rm-dialog')).toHaveCount(0)
    await expect(page.locator(opener)).toBeFocused()
    await unlocked(page)
  })

  test(`R-97: ${name} removed after the page moved focus leaves focus where the page put it`, async ({
    page,
  }) => {
    await load(page)
    await open(page, opener)
    await page.locator('#rm-remove-moved').click()
    await expect(page.locator('#rm-dialog')).toHaveCount(0)
    await expect(page.locator('#rm-stop')).toBeFocused()
    // And it stays there: nothing takes it back a moment later.
    await page.waitForTimeout(200)
    await expect(page.locator('#rm-stop')).toBeFocused()
    await unlocked(page)
  })
}

test('R-97: removed with returnFocus set, focus goes there', async ({
  page,
}) => {
  await load(page)
  await open(page, '#rm-open-heading')
  await page.locator('#rm-remove').click()
  await expect(page.locator('#rm-dialog')).toHaveCount(0)
  await expect(page.locator('#rm-heading')).toBeFocused()
  await unlocked(page)
})

test('R-97: removed with returnFocus set, after the page moved focus, focus stays', async ({
  page,
}) => {
  await load(page)
  await open(page, '#rm-open-heading')
  await page.locator('#rm-remove-moved').click()
  await expect(page.locator('#rm-dialog')).toHaveCount(0)
  await page.waitForTimeout(200)
  await expect(page.locator('#rm-stop')).toBeFocused()
})
