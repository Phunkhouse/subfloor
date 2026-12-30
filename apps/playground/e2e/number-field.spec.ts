import { expect, test, type Locator, type Page } from '@playwright/test'

// Number field: R-102 to R-104, R-223 and R-226 in docs/SPEC.md (decision 0022). Parsing, formatting and the step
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

// Sending, resetting and new limits, on a test page (COR-003, COR-004 and COR-007 in
// docs/audits/2026-12-22/correctness.md).
async function loadLimits(page: Page) {
  await page.goto('/test/number-limits/')
  await page.waitForFunction(
    () =>
      document.documentElement.hasAttribute('data-sf-numbers') &&
      !!document.querySelector('[aria-label="React limits"][data-hydrated]'),
  )
}
const reset = (page: Page, form: string) =>
  page.locator(`#${form}`).evaluate((el) => (el as HTMLFormElement).reset())
const setLimits = (page: Page, settings: Record<string, unknown>) =>
  page.evaluate(
    (next) =>
      (
        window as unknown as { setNumberSettings: (next: unknown) => void }
      ).setNumberSettings(next),
    settings,
  )

test('R-103: a number out of range is not rounded into it, however the form is sent', async ({
  page,
}) => {
  await loadLimits(page)
  const guests = field(page, 'guests')
  const sent = page.locator('#limits-sent')
  for (const text of ['20.4', '-0.4']) {
    await guests.fill(text)
    await page.locator('#limits-send').click()
    await expect(guests).toHaveValue(text)
    await expect(guests).toHaveAttribute('aria-invalid', 'true')

    await guests.fill(text)
    await guests.press('Tab')
    await expect(guests).toHaveValue(text)
    expect(await valid(guests)).toBe(false)

    await guests.fill(text)
    await guests.press('Enter')
    await expect(sent).toHaveText('nothing yet')
  }
  // In range, it is rounded as before.
  await guests.fill('19.6')
  await page.locator('#limits-send').click()
  await expect(guests).toHaveValue('20')
  await expect(sent).toHaveText('20')
})

test('R-104: a Page key takes a number out of range to the nearer end', async ({
  page,
}) => {
  await loadLimits(page)
  const guests = field(page, 'guests')
  await guests.fill('21')
  await guests.press('PageDown')
  await expect(guests).toHaveValue('20')
  await guests.fill('-1')
  await guests.press('PageUp')
  await expect(guests).toHaveValue('0')
})

test('R-204: a form reset checks the number it puts back', async ({ page }) => {
  await loadLimits(page)
  const guests = field(page, 'guests')
  const plus = button(page, 'guests', 'up')
  await guests.fill('25')
  await guests.blur()
  await expect(guests).toHaveAttribute('aria-invalid', 'true')
  await expect(plus).toHaveAttribute('aria-disabled', 'true')

  // A reset that the page cancels changes nothing.
  await page.locator('#limits-form').evaluate((form) => {
    form.addEventListener('reset', (event) => event.preventDefault(), {
      once: true,
    })
    ;(form as HTMLFormElement).reset()
  })
  await page.evaluate(() => new Promise((done) => setTimeout(done, 50)))
  await expect(guests).toHaveValue('25')
  await expect(guests).toHaveAttribute('aria-valuenow', '25')
  expect(await valid(guests)).toBe(false)

  await reset(page, 'limits-form')
  await expect(guests).toHaveValue('2')
  await expect(guests).not.toHaveAttribute('aria-invalid')
  await expect(guests).toHaveAttribute('aria-valuenow', '2')
  await expect(plus).not.toHaveAttribute('aria-disabled')
  await page.locator('#limits-send').click()
  await expect(page.locator('#limits-sent')).toHaveText('2')

  // The other way, in a form it belongs to by its attribute: the number it starts with is invalid.
  const outside = field(page, 'outside')
  await outside.fill('5')
  await expect(outside).not.toHaveAttribute('aria-invalid')
  await reset(page, 'other-form')
  await expect(outside).toHaveValue('25')
  await expect(outside).toHaveAttribute('aria-invalid', 'true')
  expect(await valid(outside)).toBe(false)
})

test('R-204: React: new limits apply at once, without mounting it again', async ({
  page,
}) => {
  await loadLimits(page)
  const input = field(page, 'react-limits')
  const log = page.locator('#react-limits-log')
  await input.fill('16')
  await expect(input).not.toHaveAttribute('aria-invalid')

  await setLimits(page, { max: 10 })
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toHaveAttribute('aria-valuemax', '10')
  expect(await valid(input)).toBe(false)
  expect(
    await input.evaluate((el) => (el as HTMLInputElement).validationMessage),
  ).toBe('Enter a number from 0 to 10.')
  await input.fill('17')
  expect(await valid(input)).toBe(false)
  await setLimits(page, { max: 30 })
  await expect(input).not.toHaveAttribute('aria-invalid')
  await expect(input).toHaveValue('17')

  // The keys and the buttons follow min and step.
  await setLimits(page, { min: 5, step: 5 })
  await input.press('ArrowUp')
  await expect(input).toHaveValue('20')
  await button(page, 'react-limits', 'down').click()
  await expect(input).toHaveValue('15')
  await input.press('PageDown')
  await expect(input).toHaveValue('5')
  await expect(button(page, 'react-limits', 'down')).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  // One report for each change: no listener was added twice.
  await expect(log).toHaveText('16, 17, 20, 15, 5')

  // Disabled, and with an error of the page's own that goes again.
  await setLimits(page, { disabled: true })
  await expect(button(page, 'react-limits', 'up')).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  await setLimits(page, { disabled: false, min: 6, error: 'Sold out.' })
  await expect(button(page, 'react-limits', 'up')).not.toHaveAttribute(
    'aria-disabled',
  )
  await setLimits(page, { error: undefined })
  await expect(page.locator('.sf-field__error')).toHaveCount(0)
  await expect(input).toHaveAttribute('aria-invalid', 'true')
})

test('R-204: React: a new locale, new decimals and buttons that come and go', async ({
  page,
}) => {
  await loadLimits(page)
  const input = field(page, 'react-limits')
  await input.fill('2.5')
  // Not while it is being typed.
  await setLimits(page, { locale: 'cs' })
  await expect(input).toHaveAttribute('data-locale', 'cs')
  await expect(input).toHaveValue('2.5')
  await input.blur()
  await expect(input).toHaveValue('2,5')
  await setLimits(page, { locale: 'en' })
  await expect(input).toHaveValue('2.5')
  // Fewer decimals never change the number by themselves.
  await setLimits(page, { decimals: 0 })
  await expect(input).toHaveAttribute('data-decimals', '0')
  await expect(input).toHaveValue('2.5')

  await setLimits(page, { decimals: 1, max: 2.5, buttons: false })
  await expect(button(page, 'react-limits', 'up')).toHaveCount(0)
  await setLimits(page, { buttons: true })
  await expect(button(page, 'react-limits', 'up')).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  await button(page, 'react-limits', 'down').click()
  await expect(input).toHaveValue('2')

  // Without a step it is a text field again.
  await setLimits(page, { step: undefined })
  await expect(input).not.toHaveAttribute('role')
  await expect(input).not.toHaveAttribute('aria-valuenow')
  await input.press('ArrowUp')
  await expect(input).toHaveValue('2')
})

test('R-204: React: a reset is not reported, and the same number typed after it is', async ({
  page,
}) => {
  await loadLimits(page)
  const input = field(page, 'react-limits')
  const log = page.locator('#react-limits-log')
  await input.fill('25')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await reset(page, 'react-limits-form')
  await expect(input).toHaveValue('2')
  await expect(input).not.toHaveAttribute('aria-invalid')
  await expect(log).toHaveText('25')
  await input.fill('25')
  await expect(log).toHaveText('25, 25')
})

/** Safari's rule (R-217): a pattern that allows "1234" but no letters means a verification code. */
const codeLike = (page: Page) =>
  page.locator('.sf-number input').evaluateAll((inputs) =>
    (inputs as HTMLInputElement[])
      .filter(({ pattern }) => {
        const whole = new RegExp(`^(?:${pattern})$`, 'v')
        return pattern !== '' && whole.test('1234') && !whole.test('a')
      })
      .map(({ id }) => id),
  )

test('R-217: no running field looks like a verification code field, and each still checks its text', async ({
  page,
}) => {
  await load(page)
  expect(await codeLike(page)).toEqual([])
  for (const id of ['quantity', 'react-quantity']) {
    const input = field(page, id)
    const message = () =>
      input.evaluate((el) => (el as HTMLInputElement).validationMessage)
    for (const text of ['abc', '-', ',', '%']) {
      await input.fill(text)
      expect(await message(), `${id}: ${text}`).toBe('Enter a number.')
      await expect(input).toHaveAttribute('aria-invalid', 'true')
    }
    await input.fill('51')
    expect(await message(), id).toBe('Enter a number from 0 to 50.')
    await input.fill('8,5')
    expect(await valid(input), id).toBe(true)
  }
})

/** The boxes of −, the number and +, from the field's id. */
const parts = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((input) =>
    ['[data-step="down"]', 'input', '[data-step="up"]'].map((part) => {
      const box = input
        .parentElement!.querySelector(part)!
        .getBoundingClientRect()
      return {
        left: box.left,
        right: box.right,
        width: box.width,
        height: box.height,
        middle: (box.top + box.bottom) / 2,
      }
    }),
  )

test('R-223: − and + stand beside the number, on one line, in the sizes of the tokens', async ({
  page,
}) => {
  await load(page)
  for (const [id, button, number, gap] of [
    ['beside', 44, 96, 8],
    ['react-beside', 44, 96, 8],
    ['beside-own', 30, 80, 10],
  ] as const) {
    const [down, input, up] = await parts(page, id)
    for (const one of [down!, up!]) {
      expect(one.width, id).toBeCloseTo(button, 1)
      expect(one.height, id).toBeCloseTo(button, 1)
      expect(Math.abs(one.middle - input!.middle), id).toBeLessThan(0.6)
    }
    expect(input!.width, id).toBeCloseTo(number, 1)
    expect(input!.left - down!.right, id).toBeCloseTo(gap, 1)
    expect(up!.left - input!.right, id).toBeCloseTo(gap, 1)
  }
  // Without `short`, the number takes the room that is left.
  const [down, input, up] = await parts(page, 'beside-wide')
  expect(input!.width).toBeGreaterThan(96)
  expect(input!.left).toBeGreaterThan(down!.right)
  expect(up!.left).toBeGreaterThan(input!.right)
  // Inside the box, as before.
  const [inside, box] = await parts(page, 'count')
  expect(inside!.left).toBeCloseTo(box!.left, 1)
  expect(inside!.width).toBeCloseTo(44, 1)
  expect(box!.width).toBeCloseTo(96 + 88, 1)
})

test('R-223: beside the number they step it, and stop at the ends', async ({
  page,
}) => {
  await load(page)
  for (const id of ['beside', 'react-beside']) {
    const down = button(page, id, 'down')
    await field(page, id).fill('1')
    await button(page, id, 'up').click()
    await expect(field(page, id)).toHaveValue('2')
    await down.click()
    await down.click()
    await expect(field(page, id)).toHaveValue('0')
    await expect(down).toHaveAttribute('aria-disabled', 'true')
    await expect(down).toHaveCSS('border-top-style', 'dashed')
  }
})

test('R-223: a smaller button has a press area of 44px, never over the number', async ({
  page,
}) => {
  await load(page)
  await field(page, 'beside-own').scrollIntoViewIfNeeded()
  const hits = () =>
    page.locator('#beside-own').evaluate((input) => {
      const root = input.parentElement!
      const at = (x: number, y: number) => {
        const hit = document.elementFromPoint(x, y)
        return hit === input
          ? 'number'
          : (hit?.closest('[data-step]')?.getAttribute('data-step') ?? 'none')
      }
      const box = (part: string) =>
        root.querySelector(part)!.getBoundingClientRect()
      const number = input.getBoundingClientRect()
      return (['down', 'up'] as const).map((step) => {
        const one = box(`[data-step="${step}"]`)
        const x = (one.left + one.right) / 2
        const y = (one.top + one.bottom) / 2
        return {
          around: [at(x - 21, y), at(x + 21, y), at(x, y - 21), at(x, y + 21)],
          beyond: at(x, y - 24),
          number: at(step === 'down' ? number.left + 2 : number.right - 2, y),
        }
      })
    })
  const [down, up] = await hits()
  expect(down!.around).toEqual(['down', 'down', 'down', 'down'])
  expect(up!.around).toEqual(['up', 'up', 'up', 'up'])
  expect([down!.beyond, up!.beyond]).not.toContain('down')
  expect([down!.number, up!.number]).toEqual(['number', 'number'])

  // A gap too narrow for all of it: the number keeps its edge.
  await page
    .locator('.own-quantity')
    .evaluate((el) =>
      (el as HTMLElement).style.setProperty('--sf-number-gap', '2px'),
    )
  for (const { number } of await hits()) expect(number).toBe('number')
})

test("R-223: the buttons beside it take the kit's button tokens", async ({
  page,
}) => {
  await load(page)
  await page.locator('#beside').evaluate((input) => {
    const field = input.closest<HTMLElement>('.sf-field')!
    field.style.setProperty('--sf-button-bg', 'rgb(1, 2, 3)')
    field.style.setProperty('--sf-button-color', 'rgb(250, 251, 252)')
    field.style.setProperty('--sf-button-border-color', 'rgb(4, 5, 6)')
    field.style.setProperty('--sf-button-hover-bg', 'rgb(7, 8, 9)')
    field.style.setProperty('--sf-radius-button', '22px')
  })
  const up = button(page, 'beside', 'up')
  await expect(up).toHaveCSS('background-color', 'rgb(1, 2, 3)')
  await expect(up).toHaveCSS('color', 'rgb(250, 251, 252)')
  await expect(up).toHaveCSS('border-top-color', 'rgb(4, 5, 6)')
  await expect(up).toHaveCSS('border-top-left-radius', '22px')
  await up.hover()
  await expect(up).toHaveCSS('background-color', 'rgb(7, 8, 9)')
})

test('R-223: right to left, − is on the right, and nothing is wider than a 320px screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await load(page)
  const widest = await page.evaluate(() =>
    Math.max(
      ...['beside', 'beside-wide', 'beside-own', 'react-beside'].map(
        (id) =>
          document
            .getElementById(id)!
            .closest('.sf-field')!
            .querySelector('[data-step="up"]')!
            .getBoundingClientRect().right,
      ),
    ),
  )
  expect(widest).toBeLessThanOrEqual(320)
  await page
    .locator('#beside')
    .evaluate((input) => input.closest('.sf-field')!.setAttribute('dir', 'rtl'))
  const [down, input, up] = await parts(page, 'beside')
  expect(down!.left).toBeGreaterThan(input!.right)
  expect(up!.right).toBeLessThan(input!.left)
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
    // The rule above does find the pattern, so its test is not empty.
    expect(await codeLike(page)).toContain('quantity')
    for (const text of ['abc', '-', ',', '%']) {
      await quantity.fill(text)
      expect(await valid(quantity), text).toBe(false)
    }
    for (const text of ['8,5', '−3.25', '12 345', '+5', '12,5 %']) {
      await quantity.fill(text)
      expect(await valid(quantity), text).toBe(true)
    }
  })

  test('R-223: without the buttons, the number is the kit’s field alone', async ({
    page,
  }) => {
    await page.goto('/number-field/')
    await expect(button(page, 'beside', 'up')).toBeHidden()
    const { width } = (await field(page, 'beside').boundingBox())!
    expect(width).toBeCloseTo(96, 1)
  })
})

for (const [id, wide] of [
  // The number, a button and a gap on each side.
  ['beside', 96 + 2 * 44 + 2 * 8],
  ['react-beside', 96 + 2 * 44 + 2 * 8],
  // Buttons inside the box.
  ['count', 96 + 2 * 44],
] as const)
  test(`R-226: ${id}: a short field in a row asks only for the room of its parts, and shrinks`, async ({
    page,
  }) => {
    await load(page)
    // A row as a project makes one: the field, then something else.
    const widths = (row: number) =>
      field(page, id).evaluate((input, width) => {
        const whole = input.closest<HTMLElement>('.sf-field')!
        let parent = whole.parentElement!
        if (!parent.matches('[data-row]')) {
          parent = document.createElement('div')
          parent.dataset.row = ''
          whole.replaceWith(parent)
          parent.append(whole, 'x')
        }
        parent.style.cssText = `display: flex; width: ${width}px`
        return [whole, whole.querySelector('.sf-number')!].map(
          (el) => el.getBoundingClientRect().width,
        )
      }, row)
    expect(await widths(600)).toEqual([wide, wide])
    const [narrow, number] = await widths(150)
    expect(narrow).toBeLessThan(150)
    expect(number).toBe(narrow)
  })
