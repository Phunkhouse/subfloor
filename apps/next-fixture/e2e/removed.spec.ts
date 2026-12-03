import { expect, test, type Page } from '@playwright/test'

// R-97 in Next.js, in production and in Strict Mode: a modal removed while open gives focus back
// only if it was lost, to `returnFocus` or the opener; focus the page moved stays.

async function open(page: Page, opener: string) {
  const dialog = page.locator('#removed')
  // Hydrated: the click reaches React.
  await expect
    .poll(async () => {
      if (!(await dialog.count())) await page.locator(opener).click()
      return dialog.getAttribute('data-state')
    })
    .toBe('open')
}

test('removed with focus in it: back to the opener, or to returnFocus', async ({
  page,
}) => {
  await page.goto('/removed')
  await open(page, '#open')
  await page.locator('#remove').click()
  await expect(page.locator('#removed')).toHaveCount(0)
  await expect(page.locator('#open')).toBeFocused()

  await open(page, '#open-heading')
  await page.locator('#remove').click()
  await expect(page.locator('#removed')).toHaveCount(0)
  await expect(page.locator('#heading')).toBeFocused()
})

test('removed after the page moved focus: focus stays there', async ({
  page,
}) => {
  await page.goto('/removed')
  await open(page, '#open-heading')
  await page.locator('#remove-moved').click()
  await expect(page.locator('#removed')).toHaveCount(0)
  await page.waitForTimeout(200)
  await expect(page.locator('#stop')).toBeFocused()
  await expect(page.locator('html')).not.toHaveAttribute('data-sf-scroll-lock')
})
