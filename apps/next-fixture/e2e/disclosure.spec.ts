import { expect, test } from '@playwright/test'

// Disclosure after Next.js's CSS build (R-146 to R-148, R-168); the playground covers the browsers.

test('the summary, its marker and a heading inside survive the CSS build', async ({
  page,
}) => {
  await page.goto('/disclosure')
  const closed = page.locator('#closed')
  const summary = closed.locator('summary')
  await expect(
    summary.getByRole('heading', { level: 2, name: 'Archived accounts 2' }),
  ).toBeVisible()
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  // The browser's own marker is gone; the kit's points to the end of the line, then down.
  expect(await summary.evaluate((el) => getComputedStyle(el).display)).toBe(
    'flex',
  )
  const marker = (id: string) =>
    page.locator(`#${id} summary`).evaluate((el) => {
      const style = getComputedStyle(el, '::before')
      // A side that is set, and not see-through.
      return ['left', 'right', 'top'].map(
        (side) =>
          style.getPropertyValue(`border-${side}-style`) !== 'none' &&
          style.getPropertyValue(`border-${side}-color`) !== 'rgba(0, 0, 0, 0)',
      )
    })
  expect(await marker('closed')).toEqual([true, false, false])
  expect(await marker('rtl')).toEqual([false, true, false])
  expect(await marker('open')).toEqual([false, false, true])
  // At the end of the row: after the title, pointing down, then up (R-168).
  const end = page.locator('#end summary')
  const sides = () =>
    end.evaluate((el) => {
      const style = getComputedStyle(el, '::before')
      return ['top', 'bottom'].map(
        (side) =>
          style.getPropertyValue(`border-${side}-style`) !== 'none' &&
          parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0,
      )
    })
  expect(
    await end.evaluate((el) => getComputedStyle(el, '::before').order),
  ).toBe('1')
  expect(await sides()).toEqual([true, false])
  await end.click()
  await expect(page.locator('#end')).toHaveJSProperty('open', true)
  expect(await sides()).toEqual([false, true])
  await summary.click()
  await expect(closed).toHaveJSProperty('open', true)
  await expect(closed.getByText('Shop, Old studio.')).toBeVisible()
})
