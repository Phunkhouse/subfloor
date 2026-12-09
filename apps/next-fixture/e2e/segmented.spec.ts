import { expect, test } from '@playwright/test'

// Segmented in a server component, and SegmentedLinks with next/link (R-36, R-40, R-131,
// R-150, R-151).

test('SegmentedLinks navigates with next/link, without a page load', async ({
  page,
}) => {
  await page.goto('/segmented')
  await expect(page.locator('#view')).toHaveText('list')
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => Object.assign(window, { kept: true }))
  await page.getByRole('link', { name: 'Board' }).click()
  await expect(page.locator('#view')).toHaveText('board')
  await expect(page).toHaveURL(/\?view=board$/)
  await expect(page.getByRole('link', { name: 'Board' })).toHaveAttribute(
    'aria-current',
    'true',
  )
  expect(await page.evaluate(() => 'kept' in window)).toBe(true)
})

test('a next/link keeps its element when the link before it goes', async ({
  page,
}) => {
  await page.goto('/segmented')
  const links = page.locator('#coming a')
  await expect(links).toHaveCount(3)
  await page.waitForLoadState('networkidle')
  await links.nth(2).evaluate((el) => el.setAttribute('data-test-mark', ''))
  await page.locator('#toggle-middle').click()
  await expect(links).toHaveText(['Soon', 'New'])
  await expect(links.nth(1)).toHaveAttribute('data-test-mark', '')
  // And it still navigates.
  await links.nth(1).click()
  await expect(page.locator('#view')).toHaveText('new')
})

test("the fade survives Next.js's CSS build", async ({ page }) => {
  // A minifier that folds the timeline into `animation` would lose the fade.
  await page.setViewportSize({ width: 320, height: 600 })
  await page.goto('/segmented')
  const row = page
    .getByRole('radiogroup', { name: 'Size' })
    .locator('.sf-segmented__row')
  await row.evaluate((el) => {
    el.style.width = '60px'
  })
  await expect
    .poll(() =>
      row.evaluate((el) =>
        parseFloat(
          getComputedStyle(el).getPropertyValue('--sf-segmented-fade-end'),
        ),
      ),
    )
    .toBeGreaterThan(0)
})

test("a choice's dot and count survive Next.js's CSS build", async ({
  page,
}) => {
  await page.goto('/segmented')
  const offer = page
    .locator('#counted')
    .getByRole('radio', { name: 'Offer 1 positions' })
  await expect(offer).toBeChecked()
  const item = page.locator('#counted .sf-segmented__item').nth(1)
  const mark = item.locator('.sf-segmented__mark')
  expect(
    await mark.evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.width, style.height, style.backgroundColor]
    }),
  ).toEqual(['8px', '8px', 'rgb(22, 163, 74)'])
  // The count's own look, and the gap between the dot, the words and the number.
  const count = item.locator('.sf-segmented__count')
  expect(await count.evaluate((el) => getComputedStyle(el).borderRadius)).toBe(
    '999px',
  )
  expect(await item.evaluate((el) => getComputedStyle(el).columnGap)).toBe(
    '8px',
  )
})
