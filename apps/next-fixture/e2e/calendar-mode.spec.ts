import { expect, test } from '@playwright/test'

// R-211: a Calendar changed from one day to a range in place, also in Strict Mode.

test('gives the new kind of value, sends its fields and resets, and the focus stays on the switch', async ({
  page,
}) => {
  await page.goto('/calendar/mode')
  await expect(page.locator('main')).toHaveAttribute('data-ready', '')
  const press = (day: string) =>
    page.locator(`#when [data-day="${day}"]`).click()
  const sent = () =>
    page
      .locator('#filter')
      .evaluate((form: HTMLFormElement) =>
        new URLSearchParams(
          [...new FormData(form)].map(([name, value]) => [name, String(value)]),
        ).toString(),
      )
  const log = page.locator('#log')

  await press('2026-12-11')
  await expect(log).toHaveText('"2026-12-11"')

  const change = page.locator('#switch')
  await change.click()
  await expect(change).toBeFocused()
  await expect(page.locator('#when .sf-calendar-field__ui')).toHaveCount(1)
  expect(await sent()).toBe('from=2026-12-12&to=2026-12-14')
  await press('2026-12-16')
  await press('2026-12-18')
  await expect(log).toHaveText(
    '"2026-12-11" {"start":"2026-12-16","end":"2026-12-16"} {"start":"2026-12-16","end":"2026-12-18"}',
  )
  expect(await sent()).toBe('from=2026-12-16&to=2026-12-18')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page.locator('#when [data-day="2026-12-13"]')).toHaveAttribute(
    'aria-selected',
    'true',
  )
  expect(await sent()).toBe('from=2026-12-12&to=2026-12-14')

  await change.click()
  await expect(change).toBeFocused()
  expect(await sent()).toBe('day=2026-12-10')
  await press('2026-12-21')
  await expect(log).toHaveText(/ "2026-12-21"$/)
  expect(await sent()).toBe('day=2026-12-21')
})
