import { expect, test } from '@playwright/test'

// Segmented in a server component, and SegmentedLinks with next/link (R-36, R-40, R-131,
// R-150, R-151, R-153 to R-155).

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
  const item = page.locator('#counted .sf-segmented__item').nth(2)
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
  // R-181: a toned, strong count is solid in the attention colour after the build.
  const strong = page
    .locator('#counted .sf-segmented__item')
    .nth(1)
    .locator('.sf-segmented__count')
  await expect(strong).toHaveAttribute('data-tone', 'attention')
  expect(
    await strong.evaluate((el) => {
      const probe = el.appendChild(document.createElement('i'))
      probe.style.color = 'var(--sf-color-attention)'
      const attention = getComputedStyle(probe).color
      probe.remove()
      return getComputedStyle(el).backgroundColor === attention
    }),
  ).toBe(true)
})

test("wrapped columns and the saved bar survive Next.js's CSS build", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 700 })
  await page.goto('/segmented')
  const group = page.getByRole('radiogroup', { name: 'Stage' })
  await expect(
    group.getByRole('radio', { name: 'Offer (saved)', exact: true }),
  ).toBeChecked()
  const tops = await group
    .locator('.sf-segmented__item')
    .evaluateAll((items) =>
      items.map((el) => Math.round(el.getBoundingClientRect().top)),
    )
  // Three columns: five stages on two lines, three on the first.
  expect(tops.filter((top) => top === tops[0]).length).toBe(3)
  expect(
    await group
      .locator('.sf-segmented__row')
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(0)
  const saved = group.locator('.sf-segmented__item[data-current]')
  expect(
    await saved.evaluate((el) => getComputedStyle(el, '::after').height),
  ).toBe('3px')
})

test("choices as wide as their words, and their one column, survive Next.js's CSS build", async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 700 })
  await page.goto('/segmented')
  const boxes = (id: string) =>
    page.locator(`#${id} .sf-segmented__item`).evaluateAll((items) =>
      items.map((el) => {
        const { top, width } = el.getBoundingClientRect()
        return { top: Math.round(top), width }
      }),
    )
  // One line, each choice its own width.
  const words = await boxes('words')
  expect(new Set(words.map(({ top }) => top)).size).toBe(1)
  expect(words[1]!.width).toBeGreaterThan(words[2]!.width + 50)
  // One column: a line for each, all as wide.
  const column = await boxes('words-column')
  expect(new Set(column.map(({ top }) => top)).size).toBe(3)
  for (const { width } of column)
    expect(Math.abs(width - column[0]!.width)).toBeLessThan(1)
})
