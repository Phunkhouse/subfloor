import { expect, test } from '@playwright/test'

// Search and suffix (R-60 to R-63) in a Next.js server component: the playground covers the
// browsers; this checks what Next.js makes of the script and the styles.
test('the clear button and suffix work in a server component', async ({
  page,
}) => {
  await page.goto('/fields')
  const search = page.getByRole('searchbox', { name: 'Search', exact: true })
  const clear = page.getByRole('button', { name: 'Clear', exact: true })
  await expect(clear).toBeVisible()
  const box = (await clear.boundingBox())!
  expect([box.width, box.height]).toEqual([44, 44])
  await clear.click()
  await expect(search).toHaveValue('')
  await expect(search).toBeFocused()
  await expect(clear).toBeHidden()

  expect((await page.locator('label[for="search"]').boundingBox())!.width).toBe(
    1,
  )
  await expect(page.locator('#budget')).toHaveAccessibleDescription('Kč')
  expect((await page.locator('#budget').boundingBox())!.width).toBe(96)
})

test("a project's own sizes survive the CSS build (R-222, R-223)", async ({
  page,
}) => {
  await page.goto('/sizes')
  const height = async (selector: string) =>
    (await page.locator(selector).boundingBox())!.height
  expect(await height('#sized')).toBe(56)
  expect(await height('.sf-select[data-inline-label]')).toBe(56)
  expect(await height('#sized-button')).toBe(60)
  await expect(page.locator('#sized-button')).toHaveCSS('font-size', '20px')
  const label = page.locator('label[for="sized"]')
  await expect(label).toHaveCSS('font-size', '20px')
  await expect(label).toHaveCSS('font-weight', '400')
  await expect(label).toHaveCSS('color', 'rgb(82, 82, 91)')
  expect(await height('label[for="sized"]')).toBe(30)
  // − and + beside the number (R-223).
  const boxes = []
  for (const part of ['[data-step="down"]', 'input', '[data-step="up"]'])
    boxes.push(
      (await page
        .locator(`.sf-number[data-buttons="beside"] > ${part}`)
        .boundingBox())!,
    )
  expect(boxes.map(({ width }) => width)).toEqual([30, 80, 30])
  expect(boxes[1]!.x - boxes[0]!.x).toBe(40)
  expect(boxes[2]!.x - boxes[1]!.x).toBe(90)
  // Unset: as before.
  expect(await height('#unsized')).toBe(44)
})

test('a date field has its calendar in a server component (R-64 to R-69)', async ({
  page,
}) => {
  await page.goto('/date')
  const field = page.locator('.sf-date')
  await expect(field).toHaveAttribute('data-enhanced', '')
  const text = page.getByRole('textbox', { name: 'Valid until' })
  await expect(text).toHaveValue('11/30/2026')
  await page.getByRole('button', { name: 'Choose a date' }).click()
  const day = page.getByRole('gridcell', {
    name: 'Thursday, November 12, 2026',
  })
  const box = (await day.boundingBox())!
  expect([box.width, box.height]).toEqual([44, 44])
  expect(
    await page
      .locator('[aria-selected="true"]')
      .evaluate((el) => getComputedStyle(el).backgroundColor),
  ).toBe('rgb(24, 24, 27)')
  await day.click()
  await expect(text).toHaveValue('11/12/2026')
  await expect(text).toBeFocused()
  await expect(page.locator('#until')).toHaveValue('2026-11-12')
})

test('a time field has its lists in a server component (R-70 to R-75)', async ({
  page,
}) => {
  await page.goto('/time')
  await expect(page.locator('.sf-time')).toHaveAttribute('data-enhanced', '')
  const text = page.getByRole('textbox', { name: 'Start' })
  await expect(text).toHaveValue('2:30 PM')
  await page.getByRole('button', { name: 'Choose a time' }).click()
  const hour = page
    .getByRole('listbox', { name: 'Hour' })
    .getByRole('option', { name: '4 PM' })
  await hour.click()
  expect((await hour.boundingBox())!.height).toBe(44)
  await expect(hour).toHaveCSS('background-color', 'rgb(24, 24, 27)')
  await page
    .getByRole('listbox', { name: 'Minute' })
    .getByRole('option', { name: '45' })
    .click()
  await expect(text).toHaveValue('4:45 PM')
  await expect(text).toBeFocused()
  await expect(page.locator('#start')).toHaveValue('16:45')
})
