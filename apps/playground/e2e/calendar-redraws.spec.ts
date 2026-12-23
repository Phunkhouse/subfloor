import { expect, test, type Page } from '@playwright/test'

// R-212 (SUB-123): the days are drawn again only when they look different. The unit tests have the
// other causes; here are the focus, the keys and a press in each browser.

const open = async (page: Page) => {
  await page.goto('/test/calendar-redraws')
  await expect(page.locator('[data-hydrated]')).toBeVisible()
  // Marks the elements themselves: drawn again, they would lose it.
  await page
    .locator('#redraws .sf-calendar__day')
    .evaluateAll((days) => days.forEach((day) => (day.dataset.kept = '')))
  return {
    day: (date: string) => page.locator(`#redraws [data-day="${date}"]`),
    kept: page.locator('#redraws .sf-calendar__day[data-kept]'),
    all: page.locator('#redraws .sf-calendar__day'),
  }
}

test("a parent's render keeps the days, the focus and the value", async ({
  page,
}) => {
  const { day, kept } = await open(page)
  await expect(kept).toHaveCount(62)
  await day('2026-12-10').focus()
  await page
    .locator('#render')
    .evaluate((button: HTMLElement) => button.click())
  await expect(page.locator('#renders')).toHaveText('1')
  await expect(kept).toHaveCount(62)
  await expect(day('2026-12-10')).toBeFocused()
  await expect(day('2026-12-10')).toHaveAttribute('aria-selected', 'true')
})

test('the keys move through both months without drawing them', async ({
  page,
}) => {
  const { day, kept, all } = await open(page)
  await day('2026-12-10').focus()
  for (const [key, date] of [
    ['ArrowRight', '2026-12-11'],
    ['ArrowDown', '2026-12-18'],
    ['ArrowDown', '2026-12-25'],
    ['ArrowDown', '2027-01-01'],
    ['ArrowLeft', '2026-12-31'],
  ] as const) {
    await page.keyboard.press(key)
    await expect(day(date)).toBeFocused()
  }
  await expect(kept).toHaveCount(62)
  await expect(page.locator('#redraws [tabindex="0"]')).toHaveCount(1)
  // Another month is drawn, with the focus in it.
  await page.keyboard.press('PageDown')
  await expect(day('2027-01-31')).toBeFocused()
  await expect(all).toHaveCount(31 + 28)
  await expect(kept).toHaveCount(0)
})

test('a press after the keys chooses that day, and is drawn', async ({
  page,
}) => {
  const { day, kept } = await open(page)
  await day('2026-12-10').focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(kept).toHaveCount(0)
  await expect(
    page.locator('#redraws .sf-calendar__day[aria-selected="true"]'),
  ).toHaveCount(3)
  await expect(day('2026-12-12')).toBeFocused()
})
