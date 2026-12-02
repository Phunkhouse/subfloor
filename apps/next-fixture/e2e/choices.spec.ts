import { expect, test } from '@playwright/test'

// Checkbox, radio and switch (R-53 to R-58) in a Next.js server component: the playground covers
// the browsers; this checks what Next.js makes of the script and the styles.
test('the choices look and work right in a server component', async ({
  page,
}) => {
  await page.goto('/choices')
  const some = page.getByRole('checkbox', { name: 'Some', exact: true })
  // Set by script, so React has started.
  await expect
    .poll(() => some.evaluate((el: HTMLInputElement) => el.indeterminate))
    .toBe(true)

  const monday = page.getByRole('checkbox', { name: 'Monday', exact: true })
  await expect(monday).toHaveAccessibleDescription('Until noon.')
  const look = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const box = el.getBoundingClientRect()
      const own = getComputedStyle(el)
      const mark = getComputedStyle(el, '::before')
      return {
        size: [box.width, box.height],
        appearance: own.appearance,
        background: own.backgroundColor,
        print: own.getPropertyValue('print-color-adjust'),
        // The switch's knob moves by a logical margin (SUB-38).
        mark: [mark.visibility, mark.clipPath.split('(')[0], mark.marginLeft],
      }
    })
  expect(await look('#mon')).toEqual({
    size: [24, 24],
    appearance: 'none',
    background: 'rgb(24, 24, 27)',
    print: 'exact',
    mark: ['visible', 'polygon', '0px'],
  })
  expect((await look('#some')).mark).toEqual(['visible', 'inset', '0px'])
  expect(await look('#alerts')).toMatchObject({
    size: [44, 26],
    mark: ['visible', 'none', '18px'],
  })
  expect((await look('#plan-1')).mark[0]).toBe('hidden')

  await page.getByText('Pro', { exact: true }).click()
  await expect(page.getByRole('radio', { name: 'Pro' })).toBeChecked()
  await page.getByRole('switch', { name: 'Alerts' }).click()
  await expect(page.locator('#alerts')).not.toBeChecked()
})
