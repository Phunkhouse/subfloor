import { expect, test } from '@playwright/test'

// R-191, R-192: also in Strict Mode (`next dev`), where React reports a mismatch in full.
test('pictures in a select come without a hydration error, in the list and the closed box', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  // The server sends words only: older browsers drop anything else inside a select.
  const html = await (await page.request.get('/select-pictures')).text()
  const select = html.match(/<select.*?<\/select>/s)![0]
  expect(select).toContain('Blue')
  expect(select).not.toMatch(/<(button|span|svg|selectedcontent)/)

  await page.goto('/select-pictures')
  await expect(page.locator('[data-hydrated]')).toBeVisible()
  const shown = page.locator('#project selectedcontent')
  await expect(shown).toHaveText('Blue')
  await expect(shown.locator('.sf-select__dot')).toHaveCSS(
    'background-color',
    'rgb(0, 0, 255)',
  )
  await expect(shown.locator('.sf-select__mark')).toHaveCSS('width', '16px')

  await page.locator('#project').selectOption('drawn')
  await expect(page.locator('#project-value')).toHaveText('drawn')
  await expect(shown).toHaveText('Drawn')
  await expect(shown.locator('svg')).toBeVisible()

  // R-193, R-194: the label inside and the changed look survive the CSS build.
  const box = page.locator('.sf-select')
  await expect(box.locator('> label')).toBeVisible()
  await expect(page.locator('#project')).toHaveCSS('border-top-width', '0px')
  const dot = () => box.evaluate((el) => getComputedStyle(el, '::after').width)
  expect(await dot()).toBe('8px')
  await page.locator('#project').selectOption('all')
  await expect.poll(dot).toBe('auto')
  expect(errors).toEqual([])
})
