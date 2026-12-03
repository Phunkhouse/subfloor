import { expect, test, type Locator, type Page } from '@playwright/test'

// Number field: R-102 to R-104 in docs/SPEC.md (decision 0022). Parsing, formatting and the step
// grid are in packages/core/test/numbers.test.ts; this proves the field in each browser.

async function load(page: Page) {
  await page.goto('/number-field/')
  await page.waitForFunction(
    () =>
      document.documentElement.hasAttribute('data-sf-numbers') &&
      !!document.querySelector('[aria-label="React demo"][data-hydrated]'),
  )
}

const field = (page: Page, id: string) => page.locator(`#${id}`)
const button = (page: Page, id: string, step: 'down' | 'up') =>
  page.locator(`#${id}`).locator(`xpath=..`).locator(`[data-step="${step}"]`)
const valid = (input: Locator) =>
  input.evaluate((el) => (el as HTMLInputElement).checkValidity())

/** Counts the `input` and `change` events of a field in `window.events`. */
async function recordEvents(input: Locator) {
  await input.evaluate((el) => {
    const w = window as unknown as { events: string[] }
    w.events = []
    for (const type of ['input', 'change'])
      el.addEventListener(type, () => w.events.push(type))
  })
}
const events = (page: Page) =>
  page.evaluate(() => (window as unknown as { events: string[] }).events)

test('R-102: a text input with the right keyboard, never type="number"', async ({
  page,
}) => {
  await load(page)
  for (const id of ['quantity', 'margin', 'amount'])
    await expect(field(page, id)).toHaveAttribute('inputmode', 'decimal')
  // Whole numbers that cannot be negative.
  await expect(field(page, 'count')).toHaveAttribute('inputmode', 'numeric')
  for (const id of ['quantity', 'count', 'amount'])
    await expect(field(page, id)).toHaveAttribute('type', 'text')
})

test('R-102: it reads a comma or a dot and shows the number in its locale when left', async ({
  page,
}) => {
  await load(page)
  const quantity = field(page, 'quantity')
  await quantity.fill('8.567')
  await quantity.blur()
  await expect(quantity).toHaveValue('8,6')

  const margin = field(page, 'margin')
  await margin.fill('-3.25')
  await margin.blur()
  await expect(margin).toHaveValue('−3,25')

  const amount = field(page, 'amount')
  await amount.fill('12345,678')
  await amount.blur()
  await expect(amount).toHaveValue('12 345,68')

  const count = field(page, 'count')
  await count.fill('4.6')
  await count.blur()
  await expect(count).toHaveValue('5')

  // Empty stays empty.
  await quantity.fill('')
  await quantity.blur()
  await expect(quantity).toHaveValue('')
})

test('R-102: the mouse wheel does not change it', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('mobile'), 'the wheel needs a mouse')
  await load(page)
  const count = field(page, 'count')
  await count.fill('3')
  await count.focus()
  const box = (await count.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, -200)
  await page.mouse.wheel(0, 200)
  await page.waitForTimeout(100)
  await expect(count).toHaveValue('3')
})

test('R-103: text it cannot read stays, and the field is invalid until it is fixed', async ({
  page,
}) => {
  await load(page)
  const quantity = field(page, 'quantity')
  await quantity.fill('abc')
  await quantity.blur()
  await expect(quantity).toHaveValue('abc')
  await expect(quantity).toHaveAttribute('aria-invalid', 'true')
  expect(await valid(quantity)).toBe(false)
  expect(
    await quantity.evaluate((el) => (el as HTMLInputElement).validationMessage),
  ).toBe('Enter a number.')

  await quantity.fill('2')
  await expect(quantity).not.toHaveAttribute('aria-invalid')
  expect(await valid(quantity)).toBe(true)
})

test('R-103: a number out of range stays as typed, and the form does not submit', async ({
  page,
}) => {
  await load(page)
  const amount = field(page, 'amount')
  await amount.fill('250000')
  await amount.blur()
  await expect(amount).toHaveValue('250 000')
  await expect(amount).toHaveAttribute('aria-invalid', 'true')
  expect(
    await amount.evaluate((el) => (el as HTMLInputElement).validationMessage),
  ).toBe('Enter at most 100\u00a0000 Kč.')

  await page.locator('#number-submit').click()
  await expect(page.locator('#number-sent')).toHaveText('nothing yet')

  await amount.fill('1250,5')
  await page.locator('#number-submit').click()
  // Send leaves the field first, so it sends the text as shown: written in the locale.
  await expect(page.locator('#number-sent')).toHaveText('amount=1\u00a0250,5')
})

test("R-103: the page's error keeps the field invalid whatever it holds", async ({
  page,
}) => {
  await load(page)
  const limit = field(page, 'limit')
  await expect(limit).toHaveAttribute('aria-invalid', 'true')
  await limit.fill('7')
  await limit.blur()
  await expect(limit).toHaveAttribute('aria-invalid', 'true')
  expect(await valid(limit)).toBe(true)
})

test('R-104: a spinbutton: arrows and Page keys step on the grid, within min and max', async ({
  page,
}) => {
  await load(page)
  const count = field(page, 'count')
  await expect(count).toHaveAttribute('role', 'spinbutton')
  await expect(count).toHaveAttribute('aria-valuemin', '0')
  await expect(count).toHaveAttribute('aria-valuemax', '20')

  await count.fill('')
  await count.focus()
  await page.keyboard.press('ArrowUp')
  await expect(count).toHaveValue('1')
  await expect(count).toHaveAttribute('aria-valuenow', '1')
  await page.keyboard.press('PageUp')
  await expect(count).toHaveValue('11')
  await page.keyboard.press('PageUp')
  await expect(count).toHaveValue('20')
  await page.keyboard.press('ArrowUp')
  await expect(count).toHaveValue('20')
  await page.keyboard.press('PageDown')
  await page.keyboard.press('PageDown')
  await page.keyboard.press('ArrowDown')
  await expect(count).toHaveValue('0')

  // Off the grid: to the next value on it.
  const quantity = field(page, 'quantity')
  await quantity.fill('1,2')
  await quantity.focus()
  await page.keyboard.press('ArrowUp')
  await expect(quantity).toHaveValue('1,5')
  await quantity.fill('1,2')
  await page.keyboard.press('ArrowDown')
  await expect(quantity).toHaveValue('1')
  // Its locale, also for screen readers.
  await page.keyboard.press('ArrowUp')
  await expect(quantity).toHaveAttribute('aria-valuetext', '1,5')

  // Text it cannot read does not change.
  await quantity.fill('abc')
  await page.keyboard.press('ArrowUp')
  await expect(quantity).toHaveValue('abc')
})

test('R-104: − and + step it, named after the field, without taking focus', async ({
  page,
}) => {
  await load(page)
  const quantity = field(page, 'quantity')
  const minus = button(page, 'quantity', 'down')
  const plus = button(page, 'quantity', 'up')
  await expect(minus).toHaveAccessibleName('Decrease: Quantity')
  await expect(plus).toHaveAccessibleName('Increase: Quantity')
  await expect(plus).toHaveAttribute('tabindex', '-1')
  await expect(plus).toBeVisible()
  expect((await plus.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  expect((await plus.boundingBox())!.width).toBeGreaterThanOrEqual(44)

  await quantity.fill('')
  await recordEvents(quantity)
  const other = page.locator('#number-page-button')
  await other.focus()
  await plus.click()
  await expect(quantity).toHaveValue('0,5')
  await expect.poll(() => events(page)).toEqual(['input', 'change'])
  // Focus stays where it was: on a phone, the keyboard does not open.
  await expect(other).toBeFocused()

  // At min, − is aria-disabled, never disabled, and does nothing.
  await minus.click()
  await expect(quantity).toHaveValue('0')
  await expect(minus).toHaveAttribute('aria-disabled', 'true')
  expect(await minus.evaluate((el) => (el as HTMLButtonElement).disabled)).toBe(
    false,
  )
  // force: Playwright waits for an aria-disabled button to become enabled.
  await minus.click({ force: true })
  await expect(quantity).toHaveValue('0')
  await plus.click()
  await expect(minus).not.toHaveAttribute('aria-disabled')

  // The margin goes below zero by its − button: the phone keyboard has no minus.
  const margin = field(page, 'margin')
  await margin.fill('0')
  await button(page, 'margin', 'down').click()
  await expect(margin).toHaveValue('−1')
})

test('R-104: the buttons are not Tab stops', async ({ page, browserName }) => {
  await load(page)
  // WebKit's Tab skips buttons anyway, as Safari's does; text fields it reaches.
  test.skip(browserName === 'webkit', 'Tab skips buttons in WebKit anyway')
  await field(page, 'quantity').focus()
  await page.keyboard.press('Tab')
  await expect(field(page, 'margin')).toBeFocused()
})

test('R-102: React reports each change of the number once, and follows its value', async ({
  page,
}) => {
  await load(page)
  const input = field(page, 'react-quantity')
  const log = page.locator('#react-number-log')
  await expect(log).toHaveText('none')

  await input.fill('2,5')
  await expect(log).toHaveText('2.5')
  // The same number, written another way: no report.
  await input.fill('2,50')
  await input.blur()
  await expect(input).toHaveValue('2,5')
  await expect(log).toHaveText('2.5')
  // Unreadable text is not reported.
  await input.fill('x')
  await expect(log).toHaveText('2.5')
  await input.fill('')
  await expect(log).toHaveText('2.5, null')

  await button(page, 'react-quantity', 'up').click()
  await expect(input).toHaveValue('0,5')
  await expect(log).toHaveText('2.5, null, 0.5')

  // A value set from outside replaces the text, and is not reported back.
  await page.locator('#react-number-set').click()
  await expect(input).toHaveValue('4,5')
  await expect(page.locator('#react-number-value')).toHaveText('4.5')
  await expect(log).toHaveText('2.5, null, 0.5')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('R-103, R-104: the buttons are hidden, and the pattern stops text that is not a number', async ({
    page,
  }) => {
    await page.goto('/number-field/')
    const quantity = field(page, 'quantity')
    await expect(quantity).toBeVisible()
    await expect(button(page, 'quantity', 'up')).toBeHidden()
    await expect(button(page, 'quantity', 'down')).toBeHidden()
    for (const text of ['abc', '-', ',', '%']) {
      await quantity.fill(text)
      expect(await valid(quantity), text).toBe(false)
    }
    for (const text of ['8,5', '−3.25', '12 345', '+5', '12,5 %']) {
      await quantity.fill(text)
      expect(await valid(quantity), text).toBe(true)
    }
  })
})
