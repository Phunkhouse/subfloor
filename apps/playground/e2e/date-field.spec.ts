import { expect, test, type Locator, type Page } from '@playwright/test'

// Date field: requirements R-64 to R-69 in docs/SPEC.md (no-JS in no-js.spec.ts; the days
// themselves in packages/core/test/dates.test.ts). On the phone projects the calendar is in a
// sheet, on the others in a popover: most tests are for both.

const TODAY = '2026-11-16'

async function load(page: Page) {
  // A fixed day, so that "today" is known; the timers still run.
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00`))
  await page.goto('/date-field/')
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
  await expect(page.locator('[data-sf-date]:not([data-enhanced])')).toHaveCount(
    0,
  )
}

const field = (page: Page, id: string) => page.locator(`.sf-date:has(> #${id})`)
const text = (page: Page, id: string) =>
  field(page, id).locator('.sf-date__text')
const button = (page: Page, id: string) =>
  field(page, id).locator('.sf-date__button')
const message = (page: Page, id: string) =>
  field(page, id).locator('.sf-date__error')
const value = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el: HTMLInputElement) => el.value)
/** The popover or sheet that has the calendar. */
const panel = (page: Page, id: string) =>
  field(page, id).locator(
    ':is(.sf-date__popover, .sf-date__sheet):has(.sf-calendar)',
  )
const day = (page: Page, id: string, date: string) =>
  panel(page, id).locator(`[data-day="${date}"]`)
const title = (page: Page, id: string) =>
  panel(page, id).locator('.sf-calendar__title')
const isPhone = (name: string) => name.startsWith('mobile-')

const settled = (element: Locator) =>
  element.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations().map((a) => a.finished))
  })

async function open(page: Page, id: string) {
  await button(page, id).click()
  const opened = panel(page, id)
  await expect(opened).toHaveAttribute('data-state', 'open')
  await settled(opened)
  return opened
}

async function expectClosed(page: Page, id: string) {
  await expect(panel(page, id)).toHaveAttribute('data-state', 'closed')
  await expect(text(page, id)).toBeFocused()
}

const style = (locator: Locator, property: string, pseudo?: string) =>
  locator.evaluate(
    (el, [name, part]) => getComputedStyle(el, part).getPropertyValue(name!),
    [property, pseudo] as const,
  )

/** Types as a person does, and leaves the field. */
async function type(page: Page, id: string, typed: string) {
  await text(page, id).fill(typed)
  await text(page, id).blur()
}

const focusedDay = (page: Page) =>
  page.evaluate(
    () => (document.activeElement as HTMLElement | null)?.dataset.day,
  )

test.describe('R-64: the native field keeps the value', () => {
  test('ours shows it in the language of its place', async ({ page }) => {
    await load(page)
    for (const [id, shown] of [
      ['czech', '30. 11. 2026'],
      ['american', '11/30/2026'],
      ['arabic', '30/11/2026'],
    ] as const) {
      await expect(text(page, id)).toHaveValue(shown)
      expect(await value(page, id)).toBe('2026-11-30')
    }
    await expect(text(page, 'start')).toHaveValue('')
  })

  test('only ours can be reached, pressed and read out', async ({ page }) => {
    await load(page)
    const native = page.locator('#until')
    await expect(native).toHaveAttribute('aria-hidden', 'true')
    await expect(native).toHaveAttribute('tabindex', '-1')
    await expect(native).toHaveCSS('opacity', '0')
    await expect(text(page, 'until')).toHaveAccessibleName('Valid until')
    await expect(text(page, 'until')).toHaveAttribute('aria-required', 'true')
    await expect(button(page, 'until')).toHaveAccessibleName('Choose a date')
    await expect(text(page, 'hidden')).toHaveAccessibleName('A hidden label')
    await expect(text(page, 'invalid')).toHaveAccessibleDescription(
      /^When we may call\. (! ?)?This day is taken\. You can change it later\.$/,
    )
    await expect(text(page, 'invalid')).toHaveAttribute('aria-invalid', 'true')
    await expect(text(page, 'react-until')).toHaveAccessibleName('Valid until')
    // The project's class is on the one that can be seen.
    await expect(text(page, 'react-until')).toHaveClass(/\bown-class\b/)

    await text(page, 'until').scrollIntoViewIfNeeded()
    const hit = await text(page, 'until').evaluate((el) => {
      const box = el.getBoundingClientRect()
      return (
        document.elementFromPoint(box.x + 20, box.y + box.height / 2) === el
      )
    })
    expect(hit).toBe(true)
    const size = (await text(page, 'until').boundingBox())!
    expect(size.height).toBe(44)
    const press = (await button(page, 'until').boundingBox())!
    expect([press.width, press.height]).toEqual([44, 44])
  })

  test('its label, and focus from a script, go to ours', async ({ page }) => {
    await load(page)
    await page.evaluate(() =>
      window.addEventListener('click', (event) => {
        document.body.dataset.cancelled = String(event.defaultPrevented)
      }),
    )
    await page.locator('label[for="start"]').click()
    await expect(text(page, 'start')).toBeFocused()
    // Only focus: a label opens neither our calendar nor, as its click is cancelled, a phone's.
    await expect(page.locator('.sf-calendar')).toHaveCount(0)
    await expect(page.locator('body')).toHaveAttribute('data-cancelled', 'true')
    await page.locator('#react-focus').click()
    await expect(text(page, 'react-until')).toBeFocused()
  })

  test('forms send and reset it', async ({ page }) => {
    await load(page)
    const data = () =>
      page
        .locator('#demo-form')
        .evaluate((form: HTMLFormElement) =>
          [...new FormData(form).entries()].map((entry) => entry.join('=')),
        )
    const first = await text(page, 'until').inputValue()
    expect(first).toContain('2026')
    await type(page, 'start', '2026-12-24')
    await type(page, 'until', '2026-12-01')
    expect(await data()).toEqual(['start=2026-12-24', 'until=2026-12-01'])
    await type(page, 'until', 'soon')
    await expect(message(page, 'until')).toBeVisible()
    await page.locator('#reset').click()
    // The browser empties our text field too, so the day must be written again.
    await expect(text(page, 'until')).toHaveValue(first)
    await expect(text(page, 'start')).toHaveValue('')
    await expect(message(page, 'until')).toBeHidden()
    expect(await data()).toEqual(['start=', 'until=2026-11-30'])
  })

  test('a form that cancels its reset keeps what was typed', async ({
    page,
  }) => {
    await load(page)
    await page
      .locator('#demo-form')
      .evaluate((form) =>
        form.addEventListener('reset', (event) => event.preventDefault()),
      )
    await type(page, 'start', 'soon')
    await page.locator('#reset').click()
    await page.waitForTimeout(50)
    await expect(text(page, 'start')).toHaveValue('soon')
    await expect(message(page, 'start')).toBeVisible()
  })

  test('ours follows its attributes, and `sync` its value', async ({
    page,
  }) => {
    await load(page)
    const native = page.locator('#start')
    await native.evaluate((el: HTMLInputElement) => (el.disabled = true))
    await expect(text(page, 'start')).toBeDisabled()
    await expect(button(page, 'start')).toBeDisabled()
    await native.evaluate((el: HTMLInputElement) => {
      el.disabled = false
      el.placeholder = 'Any day'
      el.setAttribute('aria-label', 'Start')
    })
    await expect(text(page, 'start')).toBeEnabled()
    await expect(text(page, 'start')).toHaveAttribute('placeholder', 'Any day')

    await expect(text(page, 'disabled')).toBeDisabled()
    await expect(text(page, 'readonly')).not.toBeEditable()
    await expect(button(page, 'readonly')).toBeDisabled()
  })

  test('the switch waits while someone uses the native field', async ({
    page,
  }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    await page.route(/\.js$/, async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/date-field/', { waitUntil: 'commit' })
    const native = page.locator('#start')
    await expect(page.locator('#react-render')).toBeAttached()
    await native.evaluate((el) => el.focus())
    release()
    // The others have switched.
    await expect(field(page, 'until')).toHaveAttribute('data-enhanced', '')
    await expect(field(page, 'start')).not.toHaveAttribute('data-enhanced')
    await expect(native).toBeFocused()
    await native.evaluate((el) => el.blur())
    await expect(field(page, 'start')).toHaveAttribute('data-enhanced', '')
  })
})

test.describe('R-64: plain HTML and scripts', () => {
  test('its own name comes before a label, and names the sheet', async ({
    page,
  }, info) => {
    await load(page)
    await expect(text(page, 'plain')).toHaveAccessibleName('A day')
    if (isPhone(info.project.name))
      await expect(await open(page, 'plain')).toHaveAccessibleName('A day')
    await page
      .locator('#start')
      .evaluate((el) => el.setAttribute('aria-label', 'First day'))
    await expect(text(page, 'start')).toHaveAccessibleName('First day')
  })

  test('`sync` shows a value set by a script', async ({ page }) => {
    await load(page)
    await type(page, 'plain', 'soon')
    await expect(message(page, 'plain')).toBeVisible()
    await page.locator('#plain-set').click()
    await expect(text(page, 'plain')).toHaveValue(/2027/)
    await expect(message(page, 'plain')).toBeHidden()
    await expect(text(page, 'plain')).not.toHaveAttribute('aria-invalid')
  })

  // One event at a time: a second one would correct what the first got wrong.
  for (const event of ['input', 'change'])
    for (const [id, kept] of [
      ['plain', '2027-01-15'],
      // Its parent keeps its value, and does not render again.
      ['react-ignored', '2026-11-30'],
    ] as const)
      test(`ours follows the native field when something else fills it in (${id}, ${event})`, async ({
        page,
      }) => {
        await load(page)
        await expect(text(page, id)).toHaveValue(/30/)
        // As the browser or a script does it: not through our field.
        await page.locator(`#${id}`).evaluate((el: HTMLInputElement, name) => {
          Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
          )!.set!.call(el, '2027-01-15')
          el.dispatchEvent(new Event(name, { bubbles: true }))
        }, event)
        // Long enough for a wrong value to be shown.
        await page.waitForTimeout(50)
        expect(await value(page, id)).toBe(kept)
        await expect(text(page, id)).toHaveValue(
          kept.startsWith('2027') ? /15.*2027/ : /30.*2026/,
        )
      })

  test('it follows once the event is over, so also a value that a handler gives back', async ({
    page,
  }) => {
    await load(page)
    await page.locator('#plain').evaluate((el: HTMLInputElement) => {
      // Around the field, so it runs after the field's own listeners. It changes no attribute.
      el.parentElement!.addEventListener('input', () => {
        el.value = '2026-11-30'
      })
      el.value = '2027-01-15'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await page.waitForTimeout(50)
    expect(await value(page, 'plain')).toBe('2026-11-30')
    await expect(text(page, 'plain')).toHaveValue(/30.*2026/)
  })

  test('`destroy` gives the native field back, and it can be added again', async ({
    page,
  }) => {
    await load(page)
    const native = page.locator('#plain')
    await page.locator('#plain-destroy').click()
    await expect(text(page, 'plain')).toHaveCount(0)
    await expect(native).not.toHaveAttribute('aria-hidden')
    await expect(native).not.toHaveAttribute('tabindex')
    await expect(native).toHaveCSS('opacity', '1')
    await expect(native).toHaveCSS('pointer-events', 'auto')
    expect(
      await field(page, 'plain').evaluate((el) =>
        el.style.getPropertyValue('anchor-name'),
      ),
    ).toBe('')
    // Nothing takes the focus away any more.
    await native.focus()
    await expect(native).toBeFocused()
    await native.evaluate((el) => el.blur())

    await page.locator('#plain-create').click()
    await expect(text(page, 'plain')).toHaveCount(1)
    await open(page, 'plain')
    await day(page, 'plain', '2026-11-12').click()
    await expectClosed(page, 'plain')
    expect(await value(page, 'plain')).toBe('2026-11-12')
  })

  test('`destroy` while it is open leaves the page free to scroll', async ({
    page,
  }) => {
    await load(page)
    const lock = () =>
      page.evaluate(() => [
        getComputedStyle(document.documentElement).overflowY,
        getComputedStyle(document.body).position,
      ])
    const before = await lock()
    await open(page, 'plain')
    // From a script, and no page swap: that would also destroy every dialog.
    await page
      .locator('#plain-destroy')
      .evaluate((el: HTMLButtonElement) => el.click())
    await expect(text(page, 'plain')).toHaveCount(0)
    expect(await lock()).toEqual(before)
  })

  test('a page swap while it is open leaves the page free to scroll, and it works again after', async ({
    page,
  }) => {
    await load(page)
    const lock = () =>
      page.evaluate(() => [
        getComputedStyle(document.documentElement).overflowY,
        getComputedStyle(document.body).position,
      ])
    const before = await lock()
    await open(page, 'until')
    await page.evaluate(() =>
      document.dispatchEvent(new Event('astro:before-swap')),
    )
    await expect(text(page, 'until')).toHaveCount(0)
    expect(await lock()).toEqual(before)
    await page.evaluate(() =>
      document.dispatchEvent(new Event('astro:page-load')),
    )
    await expect(text(page, 'until')).toHaveCount(1)
    await open(page, 'until')
    await expect(panel(page, 'until')).toHaveCount(1)
  })
})

test.describe('R-66: a device that changes', () => {
  test('with a mouse connected, it changes from the sheet to the popover, and back', async ({
    page,
  }) => {
    // Playwright cannot change the pointer of a page it has opened.
    await page.addInitScript(() => {
      const real = window.matchMedia.bind(window)
      const coarse = Object.assign(new EventTarget(), { matches: true })
      Object.assign(window, {
        setCoarse(matches: boolean) {
          coarse.matches = matches
          coarse.dispatchEvent(new Event('change'))
        },
      })
      window.matchMedia = (query) =>
        query === '(pointer: coarse)'
          ? (coarse as unknown as MediaQueryList)
          : real(query)
    })
    const setCoarse = (coarse: boolean) =>
      page.evaluate(
        (to) =>
          (window as unknown as { setCoarse: (to: boolean) => void }).setCoarse(
            to,
          ),
        coarse,
      )
    await load(page)
    const sheet = field(page, 'until').locator('.sf-date__sheet')
    const popover = field(page, 'until').locator('.sf-date__popover')
    await text(page, 'until').click()
    await expect(sheet).toHaveAttribute('data-state', 'open')
    await settled(sheet)

    await setCoarse(false)
    await expect(sheet).toHaveAttribute('data-state', 'closed')
    await expect(sheet).toBeHidden()
    await expect(text(page, 'until')).not.toHaveAttribute('inputmode', 'none')
    await button(page, 'until').click()
    await expect(popover).toHaveAttribute('data-state', 'open')
    await expect(popover.locator('.sf-calendar')).toHaveCount(1)

    await setCoarse(true)
    await expect(popover).toHaveAttribute('data-state', 'closed')
    await expect(text(page, 'until')).toHaveAttribute('inputmode', 'none')
    await button(page, 'until').click()
    await expect(sheet).toHaveAttribute('data-state', 'open')
    await expect(sheet.locator('.sf-calendar')).toHaveCount(1)
  })
})

test.describe('R-65: typing', () => {
  test('a day in the language of its place, or with the year first', async ({
    page,
  }) => {
    await load(page)
    for (const [id, typed, day, shown] of [
      ['czech', '24.12.2026', '2026-12-24', '24. 12. 2026'],
      ['czech', '2027-01-05', '2027-01-05', '5. 1. 2027'],
      ['american', '1/2/2027', '2027-01-02', '1/2/2027'],
      ['arabic', '٢/١/٢٠٢٧', '2027-01-02', '2/1/2027'],
    ] as const) {
      await type(page, id, typed)
      expect(await value(page, id), typed).toBe(day)
      await expect(text(page, id)).toHaveValue(shown)
      await expect(message(page, id)).toBeHidden()
    }
    await type(page, 'czech', '')
    expect(await value(page, 'czech')).toBe('')
  })

  test('what is no day stays, says so, and is not sent as the day before', async ({
    page,
  }) => {
    await load(page)
    await type(page, 'czech', '31. 11. 2026')
    await expect(text(page, 'czech')).toHaveValue('31. 11. 2026')
    expect(await value(page, 'czech')).toBe('')
    await expect(message(page, 'czech')).toHaveRole('alert')
    await expect(message(page, 'czech')).toHaveText(
      'Zadejte datum, například 31. 12. 2026.',
    )
    await expect(text(page, 'czech')).toHaveAttribute('aria-invalid', 'true')
    await expect(text(page, 'czech')).toHaveAccessibleDescription(
      /Zadejte datum/,
    )
    await type(page, 'czech', '30. 11. 2026')
    await expect(message(page, 'czech')).toBeHidden()
    await expect(text(page, 'czech')).not.toHaveAttribute('aria-invalid')
    await expect(text(page, 'czech')).toHaveAccessibleDescription('')
  })

  test('a form is not sent with text that is no day, without a day that is required, or outside the limits', async ({
    page,
  }) => {
    await load(page)
    await page.evaluate(() => {
      const w = window as unknown as { sent: number }
      w.sent = 0
      document.getElementById('demo-form')!.addEventListener('submit', (e) => {
        e.preventDefault()
        w.sent++
      })
    })
    const sent = () =>
      page.evaluate(() => (window as unknown as { sent: number }).sent)
    /** Not by a press: Firefox's message can cover the button, also of a native field. */
    const send = () =>
      page
        .locator('#demo-form')
        .evaluate((form: HTMLFormElement) =>
          form.requestSubmit(form.querySelector<HTMLElement>('#submit')),
        )
    const valid = (id: string) =>
      text(page, id).evaluate((el: HTMLInputElement) => el.validity.valid)

    await type(page, 'start', 'soon')
    await send()
    expect(await sent()).toBe(0)
    await expect(text(page, 'start')).toBeFocused()
    await type(page, 'start', '')

    for (const typed of ['', '2026-11-09', '2027-01-21']) {
      await type(page, 'until', typed)
      await send()
      expect(await sent(), typed || 'empty').toBe(0)
      expect(await valid('until')).toBe(false)
      await expect(text(page, 'until')).toBeFocused()
      // A day outside the limits says so; an empty field only when it is sent, as native ones do.
      await expect(message(page, 'until')).toBeVisible({
        visible: typed !== '',
      })
    }
    await type(page, 'until', '2027-01-20')
    expect(await valid('until')).toBe(true)
    await send()
    expect(await sent()).toBe(1)
  })

  test('Enter takes what was typed before the form is sent', async ({
    page,
  }) => {
    await load(page)
    await text(page, 'start').fill('2026-12-24')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\?start=2026-12-24&until=2026-11-30$/)
  })

  test('a form around it hears of the native field only, once for each change', async ({
    page,
  }) => {
    await load(page)
    await page.evaluate(() => {
      const w = window as unknown as { seen: string[] }
      w.seen = []
      for (const name of ['input', 'change'])
        document.addEventListener(name, (event) => {
          const { id, value } = event.target as HTMLInputElement
          w.seen.push(`${name} ${id} ${value}`)
        })
    })
    await text(page, 'start').pressSequentially('2026-12-24')
    await text(page, 'start').blur()
    // The same day again is no change.
    await type(page, 'start', '2026/12/24')
    expect(
      await page.evaluate(() => (window as unknown as { seen: string[] }).seen),
    ).toEqual(['input start 2026-12-24', 'change start 2026-12-24'])
  })
})

test.describe('R-66: opening and choosing', () => {
  test('it opens at the selected day, and a choice closes it with focus back', async ({
    page,
  }, info) => {
    await load(page)
    const opened = await open(page, 'american')
    await expect(opened).toHaveRole('dialog')
    await expect(opened).toHaveClass(
      isPhone(info.project.name) ? /sf-date__sheet/ : /sf-date__popover/,
    )
    await expect(title(page, 'american')).toHaveText('November 2026')
    await expect(day(page, 'american', '2026-11-30')).toBeFocused()
    await day(page, 'american', '2026-11-12').click()
    await expectClosed(page, 'american')
    expect(await value(page, 'american')).toBe('2026-11-12')
    await expect(text(page, 'american')).toHaveValue('11/12/2026')
  })

  test('without a day it opens at today; with limits, at the nearest day', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'start')
    await expect(day(page, 'start', TODAY)).toBeFocused()
    await page.keyboard.press('Escape')
    await expectClosed(page, 'start')
    await page
      .locator('#start')
      .evaluate((el: HTMLInputElement) => (el.min = '2027-03-10'))
    await open(page, 'start')
    await expect(day(page, 'start', '2027-03-10')).toBeFocused()
  })

  test('with limits that allow no day, the focus still goes into the calendar', async ({
    page,
  }) => {
    await load(page)
    await page.locator('#start').evaluate((el: HTMLInputElement) => {
      el.min = '2027-03-10'
      el.max = '2026-03-10'
    })
    const opened = await open(page, 'start')
    await expect(opened.locator('[data-day]:enabled')).toHaveCount(0)
    await expect(
      opened.getByRole('button', { name: 'Previous month' }),
    ).toBeFocused()
  })

  test('days outside the limits cannot be chosen, nor months without any', async ({
    page,
  }) => {
    await load(page)
    const opened = await open(page, 'until')
    await expect(day(page, 'until', '2026-11-09')).toBeDisabled()
    await expect(day(page, 'until', '2026-11-10')).toBeEnabled()
    const previous = opened.getByRole('button', { name: 'Previous month' })
    const next = opened.getByRole('button', { name: 'Next month' })
    await expect(previous).toHaveAttribute('aria-disabled', 'true')
    await previous.click({ force: true })
    await expect(title(page, 'until')).toHaveText(/2026/)
    await expect(day(page, 'until', '2026-11-30')).toBeAttached()
    // Not a click, which focuses no button in WebKit.
    await next.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    // It keeps its focus when it can no longer be used, so it is not truly disabled.
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await expect(next).not.toHaveAttribute('disabled')
    await expect(next).toBeFocused()
    await expect(day(page, 'until', '2027-01-20')).toBeEnabled()
    await expect(day(page, 'until', '2027-01-21')).toBeDisabled()
  })

  test('Today and Clear: Clear only when there is a day that may go', async ({
    page,
  }) => {
    await load(page)
    let opened = await open(page, 'start')
    const clear = () =>
      opened.locator('.sf-calendar__action', { hasText: 'Clear' })
    await expect(clear()).toBeHidden()
    await opened.getByRole('button', { name: 'Today' }).click()
    await expectClosed(page, 'start')
    expect(await value(page, 'start')).toBe(TODAY)
    opened = await open(page, 'start')
    await clear().click()
    await expectClosed(page, 'start')
    expect(await value(page, 'start')).toBe('')
    await expect(text(page, 'start')).toHaveValue('')

    // Required.
    opened = await open(page, 'until')
    await expect(clear()).toBeHidden()
    await page.keyboard.press('Escape')
    await expectClosed(page, 'until')
    await page
      .locator('#until')
      .evaluate((el: HTMLInputElement) => (el.min = '2026-11-20'))
    opened = await open(page, 'until')
    const today = opened.getByRole('button', { name: 'Today' })
    await expect(today).toHaveAttribute('aria-disabled', 'true')
    await today.click({ force: true })
    await expect(opened).toHaveAttribute('data-state', 'open')
  })

  // R-208
  test('while open, the days follow new limits, and a field that is closed takes no day', async ({
    page,
  }) => {
    await load(page)
    const id = 'react-free'
    await open(page, id)
    const limit = (name: 'min' | 'max', to: string) =>
      page
        .locator(`#${id}`)
        .evaluate((el, [key, day]) => el.setAttribute(key!, day!), [name, to])
    await limit('min', '2026-12-26')
    await expect(day(page, id, '2026-12-25')).toBeDisabled()
    // The day with the focus can no longer be chosen: on to the nearest one that can.
    await expect(day(page, id, '2026-12-26')).toBeFocused()
    await expect(
      panel(page, id).getByRole('button', { name: 'Today' }),
    ).toHaveAttribute('aria-disabled', 'true')
    await limit('max', '2026-12-28')
    await expect(day(page, id, '2026-12-29')).toBeDisabled()
    await limit('min', '2026-12-05')
    await expect(day(page, id, '2026-12-05')).toBeEnabled()
    await expect(day(page, id, '2026-12-26')).toBeFocused()

    await page
      .locator(`#${id}`)
      .evaluate((el: HTMLInputElement) => (el.readOnly = true))
    await day(page, id, '2026-12-05').click()
    await expect(panel(page, id)).toHaveAttribute('data-state', 'closed')
    expect(await value(page, id)).toBe('2026-12-24')
    await expect(page.locator('#react-log')).toHaveText('none')
  })

  test('a choice replaces text that is no day', async ({ page }) => {
    await load(page)
    await type(page, 'start', 'soon')
    await expect(message(page, 'start')).toBeVisible()
    await open(page, 'start')
    await day(page, 'start', '2026-11-20').click()
    await expectClosed(page, 'start')
    expect(await value(page, 'start')).toBe('2026-11-20')
    await expect(message(page, 'start')).toBeHidden()
  })

  test('its button closes the popover again, and a press outside leaves the focus', async ({
    page,
  }, info) => {
    test.skip(isPhone(info.project.name), 'phones have a sheet')
    await load(page)
    const opened = await open(page, 'american')
    await expect(button(page, 'american')).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    await button(page, 'american').click()
    await expect(opened).toHaveAttribute('data-state', 'closed')
    await open(page, 'american')
    await text(page, 'arabic').click()
    await expect(opened).toHaveAttribute('data-state', 'closed')
    await expect(text(page, 'arabic')).toBeFocused()
  })

  test('Alt and the down arrow open it, with what was typed', async ({
    page,
  }) => {
    await load(page)
    await text(page, 'american').fill('2/3/2027')
    await page.keyboard.press('Alt+ArrowDown')
    await expect(day(page, 'american', '2027-02-03')).toBeFocused()
    await page.keyboard.press('Escape')
    await expectClosed(page, 'american')
    await text(page, 'readonly').focus()
    await page.keyboard.press('Alt+ArrowDown')
    await page.waitForTimeout(100)
    await expect(panel(page, 'readonly')).toHaveCount(0)
  })

  test('on touch, a tap opens a sheet named by the label, without the keyboard', async ({
    page,
  }, info) => {
    test.skip(!isPhone(info.project.name), 'for phones')
    await load(page)
    await expect(text(page, 'american')).toHaveAttribute('inputmode', 'none')
    await text(page, 'american').tap()
    const opened = panel(page, 'american')
    await expect(opened).toHaveAttribute('data-state', 'open')
    await expect(opened).toHaveClass(/sf-date__sheet/)
    await expect(opened).toHaveAccessibleName('American')
    await expect(page.locator('html')).toHaveAttribute(
      'data-sf-scroll-lock',
      '',
    )
    await opened.getByRole('button', { name: 'Close' }).click()
    await expectClosed(page, 'american')
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-sf-scroll-lock',
    )
    // Not one that cannot be changed.
    await text(page, 'readonly').tap()
    await page.waitForTimeout(100)
    await expect(panel(page, 'readonly')).toHaveCount(0)
  })

  test('with a mouse, a press on the text opens nothing', async ({
    page,
  }, info) => {
    test.skip(isPhone(info.project.name), 'for computers')
    await load(page)
    await text(page, 'american').click()
    await page.waitForTimeout(100)
    await expect(panel(page, 'american')).toHaveCount(0)
  })

  for (const [id, trigger, outer] of [
    ['in-sheet', '#open-sheet', '#sheet'],
    ['react-in-modal', '#react-open-modal', '#react-modal'],
  ] as const) {
    test(`inside an open dialog (${id}), it can be used, and Escape closes only the calendar`, async ({
      page,
    }) => {
      await load(page)
      await page.locator(trigger).click()
      const dialog = page.locator(outer)
      await expect(dialog).toHaveAttribute('data-state', 'open')
      await settled(dialog)
      await open(page, id)
      await page.keyboard.press('Escape')
      await expectClosed(page, id)
      await expect(dialog).toHaveAttribute('data-state', 'open')

      await open(page, id)
      await day(page, id, '2026-11-12').click()
      await expectClosed(page, id)
      expect(await value(page, id)).toBe('2026-11-12')
      await expect(dialog).toHaveAttribute('data-state', 'open')
      await expect(page.locator('html')).toHaveAttribute(
        'data-sf-scroll-lock',
        '',
      )
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveAttribute('data-state', 'closed')
    })
  }
})

test.describe('R-67: React', () => {
  const log = (page: Page) => page.locator('#react-log')

  test('reports each change once; a parent that keeps its value gets it back', async ({
    page,
  }) => {
    await load(page)
    await type(page, 'react-until', '2026-12-01')
    await expect(log(page)).toHaveText('event 2026-12-01, until 2026-12-01')
    await open(page, 'react-free')
    await day(page, 'react-free', '2026-12-05').click()
    await expectClosed(page, 'react-free')
    await type(page, 'react-held', '2026-12-02')
    await type(page, 'react-ignored', '2026-12-02')
    await expect(log(page)).toHaveText(
      'event 2026-12-01, until 2026-12-01, free 2026-12-05, held 2026-12-02',
    )
    for (const id of ['react-held', 'react-ignored']) {
      expect(await value(page, id), id).toBe('2026-11-30')
      await expect(text(page, id)).toHaveValue(/30/)
    }
    await expect(text(page, 'react-free')).toHaveValue(/2026/)
    expect(await value(page, 'react-free')).toBe('2026-12-05')
  })

  test('follows state: its value, also empty, and its limits', async ({
    page,
  }) => {
    await load(page)
    await page.locator('#react-set').click()
    await expect(text(page, 'react-until')).toHaveValue(/2027/)
    await page.locator('#react-limit').click()
    await page.locator('#react-empty').click()
    await expect(text(page, 'react-until')).toHaveValue('')
    await open(page, 'react-until')
    await expect(day(page, 'react-until', '2026-12-10')).toBeFocused()
    await expect(day(page, 'react-until', '2026-12-09')).toBeDisabled()
    await expect(log(page)).toHaveText('none')
  })

  test('text that is no day stays after another render', async ({ page }) => {
    await load(page)
    await type(page, 'react-until', 'soon')
    await expect(log(page)).toHaveText('event , until')
    await page.locator('#react-render').click()
    await expect(page.locator('#react-renders')).toHaveText('1')
    await expect(text(page, 'react-until')).toHaveValue('soon')
    await expect(message(page, 'react-until')).toBeVisible()
    await page.locator('#react-set').click()
    await expect(text(page, 'react-until')).toHaveValue(/2027/)
    await expect(message(page, 'react-until')).toBeHidden()
  })

  // R-207
  test('what is being typed stays while its parent renders, and counts once it is left', async ({
    page,
  }) => {
    await load(page)
    const render = (id = 'react-render') =>
      page.locator(`#${id}`).evaluate((el: HTMLElement) => el.click())
    const free = text(page, 'react-free')
    await free.fill('12/1')
    await render()
    await expect(page.locator('#react-renders')).toHaveText('1')
    await expect(free).toHaveValue('12/1')
    await free.fill('12/15/2026')
    await render()
    await expect(page.locator('#react-renders')).toHaveText('2')
    await expect(free).toHaveValue('12/15/2026')
    expect(await value(page, 'react-free')).toBe('2026-12-24')
    await free.blur()
    expect(await value(page, 'react-free')).toBe('2026-12-15')
    await expect(log(page)).toHaveText('free 2026-12-15')

    // Emptied, and taken with Enter.
    await free.fill('')
    await render()
    await expect(page.locator('#react-renders')).toHaveText('3')
    await expect(free).toHaveValue('')
    await free.press('Enter')
    await expect(log(page)).toHaveText('free 2026-12-15, free')

    // The parent's own new value takes its place, and leaving the field changes nothing.
    await text(page, 'react-until').fill('12/1')
    await render('react-set')
    await expect(text(page, 'react-until')).toHaveValue(/2027/)
    await text(page, 'react-until').blur()
    await expect(text(page, 'react-until')).toHaveValue(/2027/)
    await expect(log(page)).toHaveText('free 2026-12-15, free')
  })

  test('another render follows the language of the page', async ({ page }) => {
    await load(page)
    await expect(text(page, 'react-until')).toHaveValue('11/30/2026')
    // Nothing changes on the field itself.
    await page.evaluate(() => (document.documentElement.lang = 'cs'))
    await page.locator('#react-render').click()
    await expect(page.locator('#react-renders')).toHaveText('1')
    await expect(text(page, 'react-until')).toHaveValue(/^30\D+11\D+2026$/)
  })

  test('shows the parent’s day after an early one, also without another render', async ({
    page,
  }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    await page.route(/ReactDateDemo.*\.js/, async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/date-field/', { waitUntil: 'commit' })
    await expect(page.locator('#react-in-modal')).toBeAttached()
    // Only here: an early day in another field is logged, which renders them all again.
    await page
      .locator('#react-ignored')
      .evaluate((el: HTMLInputElement) => (el.value = '2026-12-08'))
    release()
    await expect(
      page.getByRole('region', { name: 'React demo' }),
    ).toHaveAttribute('data-hydrated', '')
    await page.waitForTimeout(50)
    await expect(log(page)).toHaveText('none')
    expect(await value(page, 'react-ignored')).toBe('2026-11-30')
    await expect(text(page, 'react-ignored')).toHaveValue('11/30/2026')
  })

  test('keeps a day from before it hydrated, or gives the parent’s back', async ({
    page,
  }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    await page.route(/ReactDateDemo.*\.js/, async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/date-field/', { waitUntil: 'commit' })
    await expect(page.locator('#react-in-modal')).toBeAttached()
    for (const id of [
      'react-until',
      'react-free',
      'react-held',
      'react-ignored',
    ])
      await page.locator(`#${id}`).evaluate((el: HTMLInputElement) => {
        el.value = '2026-12-08'
        el.dispatchEvent(new Event('input', { bubbles: true }))
      })
    release()
    await expect(
      page.getByRole('region', { name: 'React demo' }),
    ).toHaveAttribute('data-hydrated', '')
    await expect(log(page)).toHaveText(
      'until 2026-12-08, free 2026-12-08, held 2026-12-08',
    )
    for (const [id, kept] of [
      ['react-until', '2026-12-08'],
      ['react-free', '2026-12-08'],
      ['react-held', '2026-11-30'],
      ['react-ignored', '2026-11-30'],
    ] as const) {
      await expect.poll(() => value(page, id), id).toBe(kept)
      await expect(text(page, id)).toHaveValue(
        kept === '2026-12-08' ? /8/ : /30/,
      )
    }
  })
})

test.describe('R-68: keyboard and names', () => {
  test('the arrows, Home, End, Page Up and Page Down move between days', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'czech')
    const go = async (keys: string, date: string) => {
      await page.keyboard.press(keys)
      expect(await focusedDay(page), keys).toBe(date)
    }
    await go('ArrowLeft', '2026-11-29')
    await go('ArrowRight', '2026-11-30')
    await go('ArrowRight', '2026-12-01')
    await expect(title(page, 'czech')).toHaveText('prosinec 2026')
    await go('ArrowUp', '2026-11-24')
    await go('ArrowDown', '2026-12-01')
    // Czech weeks start on Monday. From a Wednesday, so that one day back is not enough.
    await go('ArrowRight', '2026-12-02')
    await go('Home', '2026-11-30')
    await go('End', '2026-12-06')
    await go('PageDown', '2027-01-06')
    await go('PageUp', '2026-12-06')
    await go('Shift+PageUp', '2025-12-06')
    await go('Shift+PageDown', '2026-12-06')
    // Nothing is chosen until Enter or Space.
    expect(await value(page, 'czech')).toBe('2026-11-30')
    await page.keyboard.press('Enter')
    await expectClosed(page, 'czech')
    expect(await value(page, 'czech')).toBe('2026-12-06')
    await open(page, 'czech')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Space')
    await expectClosed(page, 'czech')
    expect(await value(page, 'czech')).toBe('2026-12-07')
  })

  test('keys stay within the limits and leave the browser’s own alone', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'until')
    for (const [keys, date] of [
      ['PageUp', '2026-11-10'],
      ['ArrowLeft', '2026-11-10'],
      ['Shift+PageDown', '2027-01-20'],
      ['ArrowDown', '2027-01-20'],
      // Not Left: that goes back a page in Playwright's WebKit.
      ['Control+ArrowUp', '2027-01-20'],
    ] as const) {
      await page.keyboard.press(keys)
      expect(await focusedDay(page), keys).toBe(date)
    }
  })

  test('a key pressed right after opening is not lost', async ({
    page,
  }, info) => {
    test.skip(isPhone(info.project.name), 'for a keyboard')
    await load(page)
    // In one task: no event that comes later has put the focus in the calendar.
    const focused = await button(page, 'american').evaluate((el) => {
      ;(el as HTMLElement).click()
      return (document.activeElement as HTMLElement | null)?.dataset.day
    })
    expect(focused).toBe('2026-11-30')
  })

  test('right to left, the left arrow goes on, and so does the left button', async ({
    page,
  }) => {
    await load(page)
    const opened = await open(page, 'arabic')
    await page.keyboard.press('ArrowLeft')
    expect(await focusedDay(page)).toBe('2026-12-01')
    await page.keyboard.press('ArrowRight')
    expect(await focusedDay(page)).toBe('2026-11-30')
    const next = (await opened
      .getByRole('button', { name: 'Next month' })
      .boundingBox())!
    const previous = (await opened
      .getByRole('button', { name: 'Previous month' })
      .boundingBox())!
    expect(next.x).toBeLessThan(previous.x)
    expect(
      await style(
        opened.locator('.sf-calendar__move > svg').first(),
        'transform',
      ),
    ).toBe('matrix(-1, 0, 0, 1, 0, 0)')
  })

  test('one day can be reached with Tab, also after the month changed', async ({
    page,
  }) => {
    await load(page)
    const opened = await open(page, 'czech')
    const stops = opened.locator('[data-day][tabindex="0"]')
    await expect(stops).toHaveCount(1)
    const next = opened.getByRole('button', { name: 'Další měsíc' })
    await next.click()
    await expect(title(page, 'czech')).toHaveText('prosinec 2026')
    await expect(stops).toHaveCount(1)
    await expect(stops).toHaveAttribute('data-day', '2026-12-30')
    await next.focus()
    await page.keyboard.press('Enter')
    await expect(next).toBeFocused()
    await expect(stops).toHaveAttribute('data-day', '2027-01-30')
  })

  test('roles, names and states are those of a grid of days', async ({
    page,
  }) => {
    await load(page)
    const opened = await open(page, 'czech')
    const grid = opened.getByRole('grid', { name: 'listopad 2026' })
    await expect(title(page, 'czech')).toHaveAttribute('aria-live', 'polite')
    await expect(grid.getByRole('columnheader')).toHaveCount(7)
    await expect(grid.getByRole('columnheader').first()).toHaveAccessibleName(
      'pondělí',
    )
    // Six weeks of November 2026, and the names.
    await expect(grid.getByRole('row')).toHaveCount(7)
    const selected = day(page, 'czech', '2026-11-30')
    await expect(selected).toHaveRole('gridcell')
    await expect(selected).toHaveAccessibleName('pondělí 30. listopadu 2026')
    await expect(selected).toHaveAttribute('aria-selected', 'true')
    await expect(opened.locator('[aria-selected="true"]')).toHaveCount(1)
    await expect(day(page, 'czech', TODAY)).toHaveAttribute(
      'aria-current',
      'date',
    )
    await expect(opened.locator('[aria-current]')).toHaveCount(1)
    await expect(day(page, 'czech', TODAY)).toHaveText('16')
    for (const name of ['Předchozí měsíc', 'Další měsíc', 'Dnes', 'Vymazat'])
      await expect(opened.getByRole('button', { name })).toBeVisible()
  })

  test('weeks start as the language has it, or as it is set', async ({
    page,
  }) => {
    await load(page)
    for (const [id, first] of [
      ['czech', 'pondělí'],
      ['american', 'Sunday'],
      ['wednesday', 'Wednesday'],
    ] as const) {
      const opened = await open(page, id)
      await expect(
        opened.getByRole('columnheader').first(),
      ).toHaveAccessibleName(first)
      // Each day is below its name.
      const monday = (await day(page, id, '2026-11-30').boundingBox())!
      const name = (await opened
        .getByRole('columnheader', { name: /^(Monday|pondělí)$/ })
        .boundingBox())!
      expect(monday.x, id).toBeCloseTo(name.x, 0)
      await page.keyboard.press('Escape')
      await expectClosed(page, id)
    }
  })
})

/** The WCAG contrast of two opaque `rgb()` colours. */
function contrast(a: string, b: string): number {
  const luminance = (colour: string) => {
    const [r, g, bl] = colour
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map((part) => {
        const c = Number(part) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

test.describe('R-69: look', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`enough contrast; selected, today and unavailable differ by more than colour (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await load(page)
      const opened = await open(page, 'until')
      const surface = await style(opened, 'background-color')
      const selected = day(page, 'until', '2026-11-30')
      const fill = await style(selected, 'background-color')
      expect(contrast(fill, surface)).toBeGreaterThanOrEqual(3)
      expect(
        contrast(await style(selected, 'color'), fill),
      ).toBeGreaterThanOrEqual(4.5)
      for (const part of [
        day(page, 'until', '2026-11-12'),
        opened.locator('.sf-calendar__weekday').first(),
        title(page, 'until'),
      ])
        expect(
          contrast(await style(part, 'color'), surface),
        ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(await style(button(page, 'until'), 'color'), surface),
      ).toBeGreaterThanOrEqual(3)

      expect(
        await style(
          day(page, 'until', TODAY),
          'border-bottom-width',
          '::after',
        ),
      ).toBe('2px')
      expect(
        await style(day(page, 'until', '2026-11-17'), 'content', '::after'),
      ).toBe('none')
      expect(
        await style(day(page, 'until', '2026-11-09'), 'text-decoration-line'),
      ).toBe('line-through')
    })
  }

  test('in forced colours, only the selected day is filled, and no day is boxed', async ({
    page,
  }, info) => {
    test.skip(
      info.project.name.includes('webkit'),
      "Playwright's WebKit does not apply forced colours",
    )
    await page.emulateMedia({ forcedColors: 'active' })
    await load(page)
    await open(page, 'until')
    const system = (name: string) =>
      page.evaluate((color) => {
        const probe = document.body.appendChild(document.createElement('i'))
        probe.style.cssText = `forced-color-adjust: none; color: ${color}`
        const found = getComputedStyle(probe).color
        probe.remove()
        return found
      }, name)
    const other = day(page, 'until', '2026-11-12')
    const selected = day(page, 'until', '2026-11-30')
    expect(await style(other, 'border-top-color')).toBe(await system('Canvas'))
    expect(await style(selected, 'background-color')).toBe(
      await system('Highlight'),
    )
    expect(await style(selected, 'color')).toBe(await system('HighlightText'))
  })

  test('44px days, nothing cut off or wider than a 320px screen, and the buttons stay in place', async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await load(page)
    const opened = await open(page, 'czech')
    const box = (await day(page, 'czech', '2026-11-12').boundingBox())!
    expect(box.height).toBe(44)
    // Seven days of 44px and the edges of a popover need 322px; a sheet has none at the sides.
    if (isPhone(info.project.name)) expect(box.width).toBe(44)
    else {
      // Too tall for the room, it scrolls inside. A scrollbar that takes up room, as on Linux,
      // takes it from the days; one over the content, as on macOS, takes none.
      const bar = await opened.evaluate((el) => {
        const { borderLeftWidth, borderRightWidth } = getComputedStyle(el)
        return (
          (el as HTMLElement).offsetWidth -
          el.clientWidth -
          parseFloat(borderLeftWidth) -
          parseFloat(borderRightWidth)
        )
      })
      expect(box.width).toBeGreaterThan(38 - bar / 7)
    }
    const sizes = await opened.evaluate((el) => ({
      wide: el.scrollWidth - el.clientWidth,
      page: document.documentElement.scrollWidth - innerWidth,
      left: el.getBoundingClientRect().left,
      right: el.getBoundingClientRect().right,
    }))
    expect(sizes.wide).toBeLessThanOrEqual(0)
    expect(sizes.page).toBeLessThanOrEqual(0)
    expect(sizes.left).toBeGreaterThanOrEqual(0)
    expect(sizes.right).toBeLessThanOrEqual(320)
    // November 2026 has six weeks from Monday, February 2027 four.
    // From the field, with real presses: Playwright's click() scrolls the page first, which gives
    // the calendar more or less room. A person's press does not.
    const footer = opened.locator('.sf-calendar__footer')
    const below = async () =>
      (await footer.boundingBox())!.y -
      (await field(page, 'czech').boundingBox())!.y
    const before = await below()
    const next = opened.getByRole('button', { name: 'Další měsíc' })
    for (let i = 0; i < 3; i++) {
      const at = (await next.boundingBox())!
      await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
    }
    await expect(title(page, 'czech')).toHaveText('únor 2027')
    expect(await below()).toBeCloseTo(before, 0)
    for (const part of [next, opened.locator('.sf-calendar__action').first()]) {
      const size = (await part.boundingBox())!
      expect(size.width).toBeGreaterThanOrEqual(44)
      expect(size.height).toBeGreaterThanOrEqual(44)
    }
  })

  for (const [id, pageDir, side] of [
    ['american', 'ltr', 'left'],
    ['american', 'rtl', 'left'],
    ['arabic', 'ltr', 'right'],
    ['arabic', 'rtl', 'right'],
    ['american', 'body rtl', 'left'],
    ['arabic', 'body rtl', 'right'],
  ] as const) {
    test(`the popover lines up with its field (${id}, page ${pageDir})`, async ({
      page,
    }, info) => {
      test.skip(isPhone(info.project.name), 'phones have a sheet')
      await page.setViewportSize({ width: 1000, height: 900 })
      await load(page)
      await page.evaluate(
        ([id, dir]) => {
          const of = dir!.startsWith('body')
            ? document.body
            : document.documentElement
          of.dir = dir!.replace('body ', '')
          // With room on both sides, so that it does not have to move to fit.
          const box = document.createElement('div')
          box.style.cssText =
            'position: fixed; top: 100px; left: 400px; width: 240px; z-index: 9'
          const place = document
            .getElementById(id!)!
            .closest<HTMLElement>('[lang]')!
          place.dir = id === 'arabic' ? 'rtl' : 'ltr'
          box.append(place)
          document.body.append(box)
        },
        [id, pageDir] as const,
      )
      const opened = await open(page, id)
      const panelBox = (await opened.boundingBox())!
      const fieldBox = (await field(page, id).boundingBox())!
      expect(panelBox.y).toBeGreaterThan(fieldBox.y + 43)
      if (side === 'left') expect(panelBox.x).toBeCloseTo(fieldBox.x, 0)
      else
        expect(panelBox.x + panelBox.width).toBeCloseTo(
          fieldBox.x + fieldBox.width,
          0,
        )
      await expect(opened.locator('.sf-calendar')).toHaveCSS(
        'direction',
        id === 'arabic' ? 'rtl' : 'ltr',
      )
    })
  }

  test('the look of the field does not depend on load order', async ({
    page,
  }) => {
    await load(page)
    const look = () =>
      text(page, 'until').evaluate((el) => {
        const s = getComputedStyle(el)
        return [s.paddingInlineEnd, s.gridColumnStart, s.height, s.width]
      })
    const before = await look()
    expect(before[0]).toBe('44px')
    for (const name of ['date', 'popover', 'dialog', 'field']) {
      await page.addStyleTag({
        path: `../../packages/core/dist/styles/${name}.css`,
      })
      expect(await look(), name).toEqual(before)
    }
    const opened = await open(page, 'until')
    expect(
      await opened.evaluate((el) => el.scrollHeight - el.clientHeight),
    ).toBe(0)
  })

  test('its tokens change it', async ({ page }) => {
    await load(page)
    await page.addStyleTag({
      content:
        ':root { --sf-calendar-day-size: 3rem; --sf-calendar-selected-bg: rgb(0, 90, 60); --sf-calendar-selected-color: rgb(255, 250, 200); --sf-calendar-padding: 10px }',
    })
    const opened = await open(page, 'until')
    const selected = day(page, 'until', '2026-11-30')
    expect((await selected.boundingBox())!.height).toBe(48)
    expect(await style(selected, 'background-color')).toBe('rgb(0, 90, 60)')
    expect(await style(selected, 'color')).toBe('rgb(255, 250, 200)')
    const body = opened.locator(
      'xpath=self::*[contains(@class,"sf-date__popover")] | self::*/div[contains(@class,"sf-dialog__body")]',
    )
    expect(await style(body, 'padding-left')).toBe('10px')
  })

  test('the focused day has a ring, also the selected one', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'until')
    await page.keyboard.press('ArrowLeft')
    const other = day(page, 'until', '2026-11-29')
    expect(await style(other, 'outline-style')).toBe('solid')
    expect(await style(other, 'outline-width')).toBe('2px')
    await page.keyboard.press('ArrowRight')
    const selected = day(page, 'until', '2026-11-30')
    expect(await style(selected, 'outline-width')).toBe('2px')
    // A gap between the ring and the fill, which can be the same colour.
    expect(await style(selected, 'box-shadow')).toContain('0px 0px 0px 4px')
  })

  test('no motion under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page)
    const opened = await open(page, 'american')
    expect(
      (await style(opened, 'transition-duration'))
        .split(',')
        .every((duration) => parseFloat(duration) === 0),
    ).toBe(true)
    if (await opened.evaluate((el) => el.matches('[popover]')))
      await expect(opened).toHaveCSS('animation-name', 'none')
  })
})

test('R-202: opens on December 9999, the last month there is', async ({
  page,
}) => {
  await load(page)
  await text(page, 'start').fill('9999-12-31')
  await text(page, 'start').blur()
  expect(await value(page, 'start')).toBe('9999-12-31')
  await open(page, 'start')
  await expect(day(page, 'start', '9999-12-31')).toHaveCount(1)
  await expect(day(page, 'start', '9999-12-31')).toBeFocused()
  await panel(page, 'start').locator('.sf-calendar__move').first().click()
  await expect(title(page, 'start')).toHaveText(/November 9999/)
})
