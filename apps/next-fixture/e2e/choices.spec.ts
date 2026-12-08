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

test('radio cards and tiles keep their layout and marks after the CSS build (R-138 to R-141)', async ({
  page,
}) => {
  await page.goto('/choices')
  const card = (id: string) => page.locator(`.sf-choice:has(> #${id})`)
  const box = async (selector: string) =>
    (await page.locator(selector).boundingBox())!
  // The card is a container, and its picture sits beside the words at this width, at the start.
  expect(
    await card('look-0').evaluate((el) => getComputedStyle(el).containerType),
  ).toBe('inline-size')
  const media = await box('.sf-choice:has(> #look-0) .sf-choice__media')
  const label = await box('label[for="look-0"]')
  expect(media.x + media.width).toBeLessThanOrEqual(label.x)
  // The chosen card's edge, by `:has()`.
  const shadow = (id: string) =>
    card(id).evaluate((el) => getComputedStyle(el).boxShadow)
  expect(await shadow('look-0')).toContain('inset')
  expect(await shadow('look-1')).toBe('none')
  // Tiles: squares with a hidden name and a ring when chosen.
  const tile = await box('.sf-choice:has(> #colour-1)')
  expect([Math.round(tile.width), Math.round(tile.height)]).toEqual([44, 44])
  const name = await box('label[for="colour-1"]')
  expect(name.width * name.height).toBeLessThanOrEqual(1)
  expect(await shadow('colour-0')).not.toBe('none')
  await card('colour-1').click()
  await expect(page.getByRole('radio', { name: 'Rose' })).toBeChecked()
  expect(await shadow('colour-1')).not.toBe('none')
  expect(await shadow('colour-0')).toBe('none')
})
