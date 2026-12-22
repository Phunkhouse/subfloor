import { expect, test, type Locator, type Page } from '@playwright/test'

// Time field: requirements R-70 to R-75 in docs/SPEC.md (no-JS in no-js.spec.ts; the times
// themselves in packages/core/test/times.test.ts). On the phone projects the lists are in a sheet,
// on the others in a popover: most tests are for both.

async function load(page: Page) {
  // A fixed time, so that "now" is known; the timers still run.
  await page.clock.setFixedTime(new Date('2026-11-16T10:20:00'))
  await page.goto('/time-field/')
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
  await expect(page.locator('[data-sf-time]:not([data-enhanced])')).toHaveCount(
    0,
  )
}

const field = (page: Page, id: string) => page.locator(`.sf-time:has(> #${id})`)
const text = (page: Page, id: string) =>
  field(page, id).locator('.sf-time__text')
const button = (page: Page, id: string) =>
  field(page, id).locator('.sf-time__button')
const message = (page: Page, id: string) =>
  field(page, id).locator('.sf-time__error')
const value = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el: HTMLInputElement) => el.value)
/** The popover or sheet that has the lists. */
const panel = (page: Page, id: string) =>
  field(page, id).locator(
    ':is(.sf-time__popover, .sf-time__sheet):has(.sf-time-lists)',
  )
const list = (page: Page, id: string, name: 'hour' | 'minute') =>
  panel(page, id).locator(`[data-list="${name}"]`)
const hour = (page: Page, id: string, at: number) =>
  list(page, id, 'hour').locator(`[data-value="${at}"]`)
const minute = (page: Page, id: string, at: number) =>
  list(page, id, 'minute').locator(`[data-value="${at}"]`)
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

/** The list and value of the option that has the focus, such as `hour 14`. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    return `${el?.parentElement?.dataset.list} ${el?.dataset.value}`
  })

/** The values of the options that can be chosen. */
const usable = (page: Page, id: string, name: 'hour' | 'minute') =>
  list(page, id, name)
    .locator('[data-value]:not([aria-disabled="true"])')
    .evaluateAll((all) =>
      all.map((el) => Number((el as HTMLElement).dataset.value)),
    )

/**
 * Where it is on the screen once it is placed, and how far the page is scrolled. Only under reduced
 * motion: in CI's image, WebKit can pause the opening for longer than this waits.
 */
async function place(locator: Locator) {
  const now = () =>
    locator.evaluate((el) => {
      const { y, height } = el.getBoundingClientRect()
      return [y, height, scrollY].map(Math.round)
    })
  let last = await now()
  await expect(async () => {
    const before = last
    await locator.page().waitForTimeout(100)
    last = await now()
    expect(last).toEqual(before)
  }).toPass()
  return last
}

/**
 * A press as a person does it. Playwright's `click()` can scroll the page first: in CI's image,
 * WebKit moved it by 58px before the press, so it would look as if the kit did it.
 */
async function press(page: Page, locator: Locator) {
  const { x, y, width, height } = (await locator.boundingBox())!
  await page.mouse.click(x + width / 2, y + height / 2)
}

/** The native field's events from here on. */
const record = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { seen: string[] }
    w.seen = []
    for (const name of ['input', 'change'])
      document.addEventListener(name, (event) => {
        const { id, value } = event.target as HTMLInputElement
        w.seen.push(`${name} ${id} ${value}`)
      })
  })
const seen = (page: Page) =>
  page.evaluate(() => (window as unknown as { seen: string[] }).seen)

test.describe('R-70: the native field keeps the value', () => {
  test('ours shows it in the language of its place', async ({ page }) => {
    await load(page)
    for (const [id, shown] of [
      ['czech', '14:30'],
      ['american', '2:30 PM'],
      ['arabic', '2:30 م'],
    ] as const) {
      await expect(text(page, id)).toHaveValue(shown)
      expect(await value(page, id)).toBe('14:30')
    }
    await expect(text(page, 'start')).toHaveValue('')
  })

  test('only ours can be reached, pressed and read out', async ({ page }) => {
    await load(page)
    const native = page.locator('#until')
    await expect(native).toHaveAttribute('aria-hidden', 'true')
    await expect(native).toHaveAttribute('tabindex', '-1')
    await expect(native).toHaveCSS('opacity', '0')
    await expect(text(page, 'until')).toHaveAccessibleName('Until')
    await expect(text(page, 'until')).toHaveAttribute('aria-required', 'true')
    await expect(button(page, 'until')).toHaveAccessibleName('Choose a time')
    await expect(text(page, 'hidden')).toHaveAccessibleName('A hidden label')
    await expect(text(page, 'invalid')).toHaveAccessibleDescription(
      /^When we may call\. (! ?)?This time is taken\. You can change it later\.$/,
    )
    await expect(text(page, 'invalid')).toHaveAttribute('aria-invalid', 'true')
    await expect(text(page, 'react-start')).toHaveAccessibleName('Start')
    // The project's class is on the one that can be seen.
    await expect(text(page, 'react-start')).toHaveClass(/\bown-class\b/)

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
    // Only focus: a label opens neither our lists nor, as its click is cancelled, a phone's.
    await expect(page.locator('.sf-time-lists')).toHaveCount(0)
    await expect(page.locator('body')).toHaveAttribute('data-cancelled', 'true')
    await page.locator('#react-focus').click()
    await expect(text(page, 'react-start')).toBeFocused()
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
    expect(first).toBe('2:30 PM')
    await type(page, 'start', '16:45')
    await type(page, 'until', '13:05')
    expect(await data()).toEqual(['start=16:45', 'until=13:05'])
    await type(page, 'until', 'soon')
    await expect(message(page, 'until')).toBeVisible()
    await page.locator('#reset').click()
    // The browser empties our text field too, so the time must be written again.
    await expect(text(page, 'until')).toHaveValue(first)
    await expect(text(page, 'start')).toHaveValue('')
    await expect(message(page, 'until')).toBeHidden()
    expect(await data()).toEqual(['start=', 'until=14:30'])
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
      el.placeholder = 'Any time'
      el.setAttribute('aria-label', 'Start')
    })
    await expect(text(page, 'start')).toBeEnabled()
    await expect(text(page, 'start')).toHaveAttribute('placeholder', 'Any time')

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
    await page.goto('/time-field/', { waitUntil: 'commit' })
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

test.describe('R-70: plain HTML and scripts', () => {
  test('its own name comes before a label, and names the sheet', async ({
    page,
  }, info) => {
    await load(page)
    await expect(text(page, 'plain')).toHaveAccessibleName('A time')
    if (isPhone(info.project.name))
      await expect(await open(page, 'plain')).toHaveAccessibleName('A time')
    await page
      .locator('#start')
      .evaluate((el) => el.setAttribute('aria-label', 'First time'))
    await expect(text(page, 'start')).toHaveAccessibleName('First time')
  })

  test('`sync` shows a value set by a script', async ({ page }) => {
    await load(page)
    await type(page, 'plain', 'soon')
    await expect(message(page, 'plain')).toBeVisible()
    await page.locator('#plain-set').click()
    await expect(text(page, 'plain')).toHaveValue('4:45 PM')
    await expect(message(page, 'plain')).toBeHidden()
    await expect(text(page, 'plain')).not.toHaveAttribute('aria-invalid')
  })

  // One event at a time: a second one would correct what the first got wrong.
  for (const event of ['input', 'change'])
    for (const [id, kept] of [
      ['plain', '16:45'],
      // Its parent keeps its value, and does not render again.
      ['react-ignored', '14:30'],
    ] as const)
      test(`ours follows the native field when something else fills it in (${id}, ${event})`, async ({
        page,
      }) => {
        await load(page)
        await expect(text(page, id)).toHaveValue('2:30 PM')
        // As the browser or a script does it: not through our field.
        await page.locator(`#${id}`).evaluate((el: HTMLInputElement, name) => {
          Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
          )!.set!.call(el, '16:45')
          el.dispatchEvent(new Event(name, { bubbles: true }))
        }, event)
        // Long enough for a wrong value to be shown.
        await page.waitForTimeout(50)
        expect(await value(page, id)).toBe(kept)
        await expect(text(page, id)).toHaveValue(
          kept === '16:45' ? '4:45 PM' : '2:30 PM',
        )
      })

  test('it follows once the event is over, so also a value that a handler gives back', async ({
    page,
  }) => {
    await load(page)
    await page.locator('#plain').evaluate((el: HTMLInputElement) => {
      // Around the field, so it runs after the field's own listeners. It changes no attribute.
      el.parentElement!.addEventListener('input', () => {
        el.value = '14:30'
      })
      el.value = '16:45'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await page.waitForTimeout(50)
    expect(await value(page, 'plain')).toBe('14:30')
    await expect(text(page, 'plain')).toHaveValue('2:30 PM')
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
    await minute(page, 'plain', 45).click()
    await expectClosed(page, 'plain')
    expect(await value(page, 'plain')).toBe('14:45')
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

test.describe('R-72: a device that changes', () => {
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
    const sheet = field(page, 'until').locator('.sf-time__sheet')
    const popover = field(page, 'until').locator('.sf-time__popover')
    await text(page, 'until').click()
    await expect(sheet).toHaveAttribute('data-state', 'open')
    await settled(sheet)

    await setCoarse(false)
    await expect(sheet).toHaveAttribute('data-state', 'closed')
    await expect(sheet).toBeHidden()
    await expect(text(page, 'until')).not.toHaveAttribute('inputmode', 'none')
    await button(page, 'until').click()
    await expect(popover).toHaveAttribute('data-state', 'open')
    await expect(popover.locator('.sf-time-lists')).toHaveCount(1)

    await setCoarse(true)
    await expect(popover).toHaveAttribute('data-state', 'closed')
    await expect(text(page, 'until')).toHaveAttribute('inputmode', 'none')
    await button(page, 'until').click()
    await expect(sheet).toHaveAttribute('data-state', 'open')
    await expect(sheet.locator('.sf-time-lists')).toHaveCount(1)
  })
})

test.describe('R-71: typing', () => {
  test('a time in the language of its place, in 24 hours, or with AM or PM', async ({
    page,
  }) => {
    await load(page)
    for (const [id, typed, time, shown] of [
      ['czech', '9.05', '09:05', '9:05'],
      ['czech', '1645', '16:45', '16:45'],
      ['czech', '3 pm', '15:00', '15:00'],
      ['american', '9:05 am', '09:05', '9:05 AM'],
      ['american', '16:37', '16:37', '4:37 PM'],
      ['arabic', '٩:٠٥ ص', '09:05', '9:05 ص'],
      ['arabic', '٢:٣٠ م', '14:30', '2:30 م'],
    ] as const) {
      await type(page, id, typed)
      expect(await value(page, id), typed).toBe(time)
      await expect(text(page, id)).toHaveValue(shown)
      await expect(message(page, id)).toBeHidden()
    }
    await type(page, 'czech', '')
    expect(await value(page, 'czech')).toBe('')
  })

  test('what is no time, or could be two, stays, says so, and is not sent as the time before', async ({
    page,
  }) => {
    await load(page)
    for (const [id, typed, error, right] of [
      ['czech', '24:30', 'Zadejte čas, například 14:30.', '13:30'],
      ['american', '3:30', 'Enter a time such as 2:30 PM.', '3:30 PM'],
    ] as const) {
      await type(page, id, typed)
      await expect(text(page, id)).toHaveValue(typed)
      expect(await value(page, id)).toBe('')
      await expect(message(page, id)).toHaveRole('alert')
      await expect(message(page, id)).toHaveText(error)
      await expect(text(page, id)).toHaveAttribute('aria-invalid', 'true')
      await expect(text(page, id)).toHaveAccessibleDescription(
        new RegExp(error.slice(0, 10)),
      )
      await type(page, id, right)
      await expect(message(page, id)).toBeHidden()
      await expect(text(page, id)).not.toHaveAttribute('aria-invalid')
      await expect(text(page, id)).toHaveAccessibleDescription('')
    }
  })

  test('a form is not sent with text that is no time, without a time that is required, or outside the limits', async ({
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

    for (const typed of ['', '09:29 am', '17:11']) {
      await type(page, 'until', typed)
      await send()
      expect(await sent(), typed || 'empty').toBe(0)
      expect(await valid('until')).toBe(false)
      await expect(text(page, 'until')).toBeFocused()
      // A time outside the limits says so; an empty field only when it is sent, as native ones do.
      await expect(message(page, 'until')).toBeVisible({
        visible: typed !== '',
      })
    }
    await type(page, 'until', '17:10')
    expect(await valid('until')).toBe(true)
    await send()
    expect(await sent()).toBe(1)
  })

  test('Enter takes what was typed before the form is sent', async ({
    page,
  }) => {
    await load(page)
    await text(page, 'start').fill('16:45')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\?start=16%3A45&until=14%3A30$/)
  })

  test('a form around it hears of the native field only, once for each change', async ({
    page,
  }) => {
    await load(page)
    await record(page)
    await text(page, 'start').pressSequentially('16:45')
    await text(page, 'start').blur()
    // The same time again is no change.
    await type(page, 'start', '4:45pm')
    expect(await seen(page)).toEqual([
      'input start 16:45',
      'change start 16:45',
    ])
  })

  test('opening with the keyboard keeps seconds that are not shown', async ({
    page,
  }) => {
    await load(page)
    await page.locator('#plain').evaluate((el: HTMLInputElement) => {
      el.value = '14:30:15'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await page.waitForTimeout(50)
    await expect(text(page, 'plain')).toHaveValue('2:30 PM')
    await text(page, 'plain').focus()
    await page.keyboard.press('Alt+ArrowDown')
    await expect(hour(page, 'plain', 14)).toBeFocused()
    await page.keyboard.press('Escape')
    await expectClosed(page, 'plain')
    expect(await value(page, 'plain')).toBe('14:30:15')
  })
})

test.describe('R-72: opening and choosing', () => {
  test('it opens at the time; an hour counts at once, a minute closes it with focus back', async ({
    page,
  }, info) => {
    await load(page)
    const opened = await open(page, 'american')
    await expect(opened).toHaveRole('dialog')
    await expect(opened).toHaveClass(
      isPhone(info.project.name) ? /sf-time__sheet/ : /sf-time__popover/,
    )
    await expect(hour(page, 'american', 14)).toBeFocused()
    await expect(hour(page, 'american', 14)).toBeInViewport({ ratio: 1 })
    await expect(minute(page, 'american', 30)).toBeInViewport({ ratio: 1 })
    await record(page)
    await hour(page, 'american', 16).click()
    expect(await value(page, 'american')).toBe('16:30')
    await expect(text(page, 'american')).toHaveValue('4:30 PM')
    await expect(hour(page, 'american', 16)).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(hour(page, 'american', 14)).toHaveAttribute(
      'aria-selected',
      'false',
    )
    await expect(opened).toHaveAttribute('data-state', 'open')
    expect(await focused(page)).toBe('minute 30')
    await minute(page, 'american', 45).click()
    await expectClosed(page, 'american')
    expect(await value(page, 'american')).toBe('16:45')
    await expect(text(page, 'american')).toHaveValue('4:45 PM')
    expect(await seen(page)).toEqual([
      'input american 16:30',
      'change american 16:30',
      'input american 16:45',
      'change american 16:45',
    ])
  })

  test('closing keeps the hour that was chosen; the same minute only closes', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'american')
    await hour(page, 'american', 15).click()
    await page.keyboard.press('Escape')
    await expectClosed(page, 'american')
    expect(await value(page, 'american')).toBe('15:30')
    await open(page, 'american')
    await minute(page, 'american', 30).click()
    await expectClosed(page, 'american')
    expect(await value(page, 'american')).toBe('15:30')
  })

  test('empty, it opens near now, and a minute needs an hour first', async ({
    page,
  }) => {
    await load(page)
    const opened = await open(page, 'start')
    expect(await focused(page)).toBe('hour 10')
    await expect(opened.locator('[aria-selected="true"]')).toHaveCount(0)
    expect(await usable(page, 'start', 'minute')).toEqual([])
    await minute(page, 'start', 15).click({ force: true })
    expect(await value(page, 'start')).toBe('')
    await expect(opened).toHaveAttribute('data-state', 'open')
    await hour(page, 'start', 9).click()
    expect(await value(page, 'start')).toBe('09:00')
    expect(await usable(page, 'start', 'minute')).toHaveLength(12)
    expect(await focused(page)).toBe('minute 0')
  })

  test('with limits, it opens at the nearest hour, and only allowed times can be chosen', async ({
    page,
  }) => {
    await load(page)
    const opened = await open(page, 'until')
    expect(await usable(page, 'until', 'hour')).toEqual([
      9, 10, 11, 12, 13, 14, 15, 16, 17,
    ])
    await hour(page, 'until', 8).click({ force: true })
    expect(await value(page, 'until')).toBe('14:30')
    // 17:30 is too late: the nearest minute in the list.
    await hour(page, 'until', 17).click()
    expect(await value(page, 'until')).toBe('17:10')
    expect(await usable(page, 'until', 'minute')).toEqual([0, 5, 10])
    await minute(page, 'until', 15).click({ force: true })
    expect(await value(page, 'until')).toBe('17:10')
    await hour(page, 'until', 9).click()
    expect(await value(page, 'until')).toBe('09:30')
    expect(await usable(page, 'until', 'minute')).toEqual([
      30, 35, 40, 45, 50, 55,
    ])
    await expect(opened).toHaveAttribute('data-state', 'open')
    await page.keyboard.press('Escape')
    await expectClosed(page, 'until')

    await page
      .locator('#start')
      .evaluate((el: HTMLInputElement) => (el.min = '13:20'))
    await open(page, 'start')
    expect(await focused(page)).toBe('hour 13')
    await hour(page, 'start', 13).click()
    expect(await value(page, 'start')).toBe('13:20')
  })

  test('limits over midnight, as the browser checks them', async ({ page }) => {
    await load(page)
    const valid = () =>
      text(page, 'night').evaluate((el: HTMLInputElement) => el.validity.valid)
    expect(await valid()).toBe(true)
    await open(page, 'night')
    expect(await usable(page, 'night', 'hour')).toEqual([
      0, 1, 2, 3, 4, 5, 6, 22, 23,
    ])
    await hour(page, 'night', 6).click()
    expect(await value(page, 'night')).toBe('06:00')
    expect(await usable(page, 'night', 'minute')).toEqual([0])
    expect(await valid()).toBe(true)
    await page.keyboard.press('Escape')
    await expectClosed(page, 'night')
    await type(page, 'night', '12:00 pm')
    expect(await valid()).toBe(false)
    await expect(message(page, 'night')).toBeVisible()
    // Chromium and WebKit have a message for these too, though they are valid.
    for (const typed of ['11:30 pm', '3:00 am']) {
      await type(page, 'night', typed)
      expect(await valid(), typed).toBe(true)
      await expect(message(page, 'night')).toBeHidden()
    }
  })

  test('with limits that allow nothing, the focus still goes into the lists', async ({
    page,
  }) => {
    await load(page)
    // Only 10:02, which is not in the list.
    await page.locator('#start').evaluate((el: HTMLInputElement) => {
      el.min = '10:02'
      el.max = '10:02'
    })
    await open(page, 'start')
    expect(await usable(page, 'start', 'hour')).toEqual([])
    expect(await focused(page)).toBe('hour 0')
    await page.keyboard.press('Enter')
    expect(await value(page, 'start')).toBe('')
    await page.keyboard.press('Escape')
    await expectClosed(page, 'start')
    await type(page, 'start', '10:02 am')
    expect(await value(page, 'start')).toBe('10:02')
    await expect(message(page, 'start')).toBeHidden()
  })

  test('minutes in steps of 5 or of its own, and the field’s own minute while it has it', async ({
    page,
  }) => {
    await load(page)
    const all = (id: string) =>
      list(page, id, 'minute').locator('[data-value]').allTextContents()
    await open(page, 'quarters')
    expect(await all('quarters')).toEqual(['00', '15', '30', '45'])
    await page.keyboard.press('Escape')
    await expectClosed(page, 'quarters')

    await open(page, 'own')
    const fives = Array.from({ length: 12 }, (_, i) =>
      String(i * 5).padStart(2, '0'),
    )
    expect(await all('own')).toEqual([...fives, '37'].sort())
    await hour(page, 'own', 16).click()
    expect(await value(page, 'own')).toBe('16:37')
    expect(await focused(page)).toBe('minute 37')
    await minute(page, 'own', 40).click()
    await expectClosed(page, 'own')
    await open(page, 'own')
    expect(await all('own')).toEqual(fives)
  })

  test('Clear is there only when there is a time that may go, and nothing moves when it comes', async ({
    page,
  }) => {
    // Its opening moves it too, by 4px (see `place`).
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page)
    const opened = await open(page, 'start')
    const clear = opened.getByRole('button', { name: 'Clear' })
    await expect(clear).toBeHidden()
    const before = await place(opened)
    await press(page, hour(page, 'start', 9))
    await expect(clear).toBeVisible()
    expect(await place(opened)).toEqual(before)
    await clear.click()
    await expectClosed(page, 'start')
    expect(await value(page, 'start')).toBe('')
    await expect(text(page, 'start')).toHaveValue('')

    // Required.
    await open(page, 'until')
    await expect(
      panel(page, 'until').locator('.sf-time-lists__footer'),
    ).toBeHidden()
  })

  test('a choice replaces text that is no time', async ({ page }) => {
    await load(page)
    await type(page, 'start', 'soon')
    await expect(message(page, 'start')).toBeVisible()
    await open(page, 'start')
    await hour(page, 'start', 9).click()
    await expect(message(page, 'start')).toBeHidden()
    await expect(text(page, 'start')).toHaveValue('9:00 AM')
    await minute(page, 'start', 20).click()
    await expectClosed(page, 'start')
    expect(await value(page, 'start')).toBe('09:20')
  })

  test('while open, the lists follow the field', async ({ page }) => {
    await load(page)
    await open(page, 'american')
    await page.locator('#american').evaluate((el: HTMLInputElement) => {
      el.value = '15:45'
      el.max = '16:00'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await expect(hour(page, 'american', 15)).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(minute(page, 'american', 45)).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(hour(page, 'american', 17)).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    // The focus stays where the user has it.
    expect(await focused(page)).toBe('hour 14')
  })

  // R-208
  test('while open, the minutes follow a new time or step, and an hour keeps the minute', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'american')
    const at = await focused(page)
    await page.locator('#american').evaluate((el: HTMLInputElement) => {
      el.value = '14:37'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const chosen = list(page, 'american', 'minute').locator(
      '[aria-selected="true"]',
    )
    await expect(chosen).toHaveText('37')
    expect(await focused(page)).toBe(at)
    await hour(page, 'american', 16).click()
    expect(await value(page, 'american')).toBe('16:37')
    expect(await focused(page)).toBe('minute 37')

    // Another step: the minute with the focus is still there, in its place in the list.
    await field(page, 'american').evaluate(
      (el) => (el.dataset.minuteStep = '30'),
    )
    const minutes = list(page, 'american', 'minute').locator('[data-value]')
    await expect(minutes).toHaveText(['00', '30', '37'])
    expect(await focused(page)).toBe('minute 37')
    // It goes with its time, and the focus to the one chosen now.
    await page.locator('#american').evaluate((el: HTMLInputElement) => {
      el.value = '16:30'
      el.max = '17:00'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await expect(minutes).toHaveText(['00', '30'])
    expect(await focused(page)).toBe('minute 30')
    // With the limit, the last hour has only its first minute.
    await hour(page, 'american', 17).click()
    expect(await value(page, 'american')).toBe('17:00')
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
    await text(page, 'american').fill('4:45 pm')
    await page.keyboard.press('Alt+ArrowDown')
    await expect(hour(page, 'american', 16)).toBeFocused()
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
    await expect(opened).toHaveClass(/sf-time__sheet/)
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
    test(`inside an open dialog (${id}), it can be used, and Escape closes only the lists`, async ({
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
      await hour(page, id, 9).click()
      await minute(page, id, 15).click()
      await expectClosed(page, id)
      expect(await value(page, id)).toBe('09:15')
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

test.describe('R-73: React', () => {
  const log = (page: Page) => page.locator('#react-log')

  test('reports each change once; a parent that keeps its value gets it back', async ({
    page,
  }) => {
    await load(page)
    // An invalid value shows nothing, and is no change.
    await expect(text(page, 'react-odd')).toHaveValue('')
    await expect(log(page)).toHaveText('none')
    await type(page, 'react-start', '13:05')
    await expect(log(page)).toHaveText('event 13:05, start 13:05')
    await open(page, 'react-free')
    await hour(page, 'react-free', 10).click()
    await minute(page, 'react-free', 45).click()
    await expectClosed(page, 'react-free')
    await type(page, 'react-held', '13:10')
    await type(page, 'react-ignored', '13:10')
    await expect(log(page)).toHaveText(
      'event 13:05, start 13:05, free 10:05, free 10:45, held 13:10',
    )
    for (const id of ['react-held', 'react-ignored']) {
      expect(await value(page, id), id).toBe('14:30')
      await expect(text(page, id)).toHaveValue('2:30 PM')
    }
    await expect(text(page, 'react-free')).toHaveValue('10:45 AM')
    expect(await value(page, 'react-free')).toBe('10:45')
  })

  for (const id of ['react-held', 'react-ignored'])
    test(`the open lists show what the parent keeps (${id})`, async ({
      page,
    }) => {
      await load(page)
      await open(page, id)
      await hour(page, id, 9).click()
      await expect(hour(page, id, 14)).toHaveAttribute('aria-selected', 'true')
      await expect(hour(page, id, 9)).toHaveAttribute('aria-selected', 'false')
      await minute(page, id, 45).click()
      await expectClosed(page, id)
      expect(await value(page, id)).toBe('14:30')
      await expect(text(page, id)).toHaveValue('2:30 PM')
      await expect(log(page)).toHaveText(
        id === 'react-held' ? 'held 09:30, held 14:45' : 'none',
      )
    })

  test('follows state: its value, also empty, and its limits', async ({
    page,
  }) => {
    await load(page)
    await page.locator('#react-set').click()
    await expect(text(page, 'react-start')).toHaveValue('4:45 PM')
    await page.locator('#react-limit').click()
    await page.locator('#react-empty').click()
    await expect(text(page, 'react-start')).toHaveValue('')
    await open(page, 'react-start')
    expect((await usable(page, 'react-start', 'hour'))[0]).toBe(10)
    await expect(log(page)).toHaveText('none')
  })

  test('text that is no time stays after another render', async ({ page }) => {
    await load(page)
    await type(page, 'react-start', 'soon')
    await expect(log(page)).toHaveText('event , start')
    await page.locator('#react-render').click()
    await expect(page.locator('#react-renders')).toHaveText('1')
    await expect(text(page, 'react-start')).toHaveValue('soon')
    await expect(message(page, 'react-start')).toBeVisible()
    await page.locator('#react-set').click()
    await expect(text(page, 'react-start')).toHaveValue('4:45 PM')
    await expect(message(page, 'react-start')).toBeHidden()
  })

  // R-207
  test('what is being typed stays while its parent renders, and counts once it is left', async ({
    page,
  }) => {
    await load(page)
    const render = (id = 'react-render') =>
      page.locator(`#${id}`).evaluate((el: HTMLElement) => el.click())
    const free = text(page, 'react-free')
    await free.fill('14')
    await render()
    await expect(page.locator('#react-renders')).toHaveText('1')
    await expect(free).toHaveValue('14')
    await free.fill('14:37')
    await render()
    await expect(page.locator('#react-renders')).toHaveText('2')
    await expect(free).toHaveValue('14:37')
    expect(await value(page, 'react-free')).toBe('09:05')
    await free.blur()
    expect(await value(page, 'react-free')).toBe('14:37')
    await expect(log(page)).toHaveText('free 14:37')

    // Emptied, and taken with Enter.
    await free.fill('')
    await render()
    await expect(page.locator('#react-renders')).toHaveText('3')
    await expect(free).toHaveValue('')
    await free.press('Enter')
    await expect(log(page)).toHaveText('free 14:37, free')

    // The parent's own new value takes its place, and leaving the field changes nothing.
    await text(page, 'react-start').fill('14')
    await render('react-set')
    await expect(text(page, 'react-start')).toHaveValue(/4:45/)
    await text(page, 'react-start').blur()
    await expect(text(page, 'react-start')).toHaveValue(/4:45/)
    await expect(log(page)).toHaveText('free 14:37, free')
  })

  test('another render follows the language of the page', async ({ page }) => {
    await load(page)
    await expect(text(page, 'react-start')).toHaveValue('2:30 PM')
    // Nothing changes on the field itself.
    await page.evaluate(() => (document.documentElement.lang = 'cs'))
    await page.locator('#react-render').click()
    await expect(page.locator('#react-renders')).toHaveText('1')
    await expect(text(page, 'react-start')).toHaveValue('14:30')
  })

  test('shows the parent’s time after an early one, also without another render', async ({
    page,
  }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    await page.route(/ReactTimeDemo.*\.js/, async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/time-field/', { waitUntil: 'commit' })
    await expect(page.locator('#react-in-modal')).toBeAttached()
    // Only here: an early time in another field is logged, which renders them all again.
    await page
      .locator('#react-ignored')
      .evaluate((el: HTMLInputElement) => (el.value = '11:08'))
    release()
    await expect(
      page.getByRole('region', { name: 'React demo' }),
    ).toHaveAttribute('data-hydrated', '')
    await page.waitForTimeout(50)
    await expect(log(page)).toHaveText('none')
    expect(await value(page, 'react-ignored')).toBe('14:30')
    await expect(text(page, 'react-ignored')).toHaveValue('2:30 PM')
  })

  test('keeps a time from before it hydrated, or gives the parent’s back', async ({
    page,
  }) => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    await page.route(/ReactTimeDemo.*\.js/, async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/time-field/', { waitUntil: 'commit' })
    await expect(page.locator('#react-in-modal')).toBeAttached()
    for (const id of [
      'react-start',
      'react-free',
      'react-held',
      'react-ignored',
    ])
      await page.locator(`#${id}`).evaluate((el: HTMLInputElement) => {
        el.value = '11:08'
        el.dispatchEvent(new Event('input', { bubbles: true }))
      })
    release()
    await expect(
      page.getByRole('region', { name: 'React demo' }),
    ).toHaveAttribute('data-hydrated', '')
    await expect(log(page)).toHaveText('start 11:08, free 11:08, held 11:08')
    for (const [id, kept] of [
      ['react-start', '11:08'],
      ['react-free', '11:08'],
      ['react-held', '14:30'],
      ['react-ignored', '14:30'],
    ] as const) {
      await expect.poll(() => value(page, id), id).toBe(kept)
      await expect(text(page, id)).toHaveValue(
        kept === '11:08' ? '11:08 AM' : '2:30 PM',
      )
    }
  })
})

test.describe('R-74: keyboard and names', () => {
  test('the arrows, Home and End move in a list, and across; moving chooses nothing', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'czech')
    const go = async (keys: string, to: string) => {
      await page.keyboard.press(keys)
      expect(await focused(page), keys).toBe(to)
    }
    await go('ArrowDown', 'hour 15')
    await go('ArrowUp', 'hour 14')
    await go('End', 'hour 23')
    await go('ArrowDown', 'hour 23')
    await go('Home', 'hour 0')
    await go('ArrowUp', 'hour 0')
    await expect(hour(page, 'czech', 0)).toBeInViewport({ ratio: 1 })
    await go('ArrowLeft', 'hour 0')
    await go('ArrowRight', 'minute 30')
    await go('ArrowRight', 'minute 30')
    await go('ArrowDown', 'minute 35')
    await go('ArrowLeft', 'hour 0')
    // Not Left: that goes back a page in Playwright's WebKit.
    await go('Control+ArrowDown', 'hour 0')
    expect(await value(page, 'czech')).toBe('14:30')
    await go('ArrowDown', 'hour 1')
    await page.keyboard.press('Enter')
    expect(await value(page, 'czech')).toBe('01:30')
    expect(await focused(page)).toBe('minute 30')
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('Space')
    await expectClosed(page, 'czech')
    expect(await value(page, 'czech')).toBe('01:25')
  })

  test('keys skip what cannot be chosen', async ({ page }) => {
    await load(page)
    await open(page, 'until')
    for (const [key, to] of [
      ['Home', 'hour 9'],
      ['ArrowUp', 'hour 9'],
      ['End', 'hour 17'],
      ['ArrowDown', 'hour 17'],
    ] as const) {
      await page.keyboard.press(key)
      expect(await focused(page), key).toBe(to)
    }
    await page.keyboard.press('Escape')
    await expectClosed(page, 'until')
    // Between the two parts of limits over midnight.
    await open(page, 'night')
    await page.keyboard.press('Home')
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowDown')
    expect(await focused(page)).toBe('hour 22')
    // Without an hour, there is no minute to go to.
    await page.keyboard.press('Escape')
    await expectClosed(page, 'night')
    await open(page, 'start')
    await page.keyboard.press('ArrowRight')
    expect(await focused(page)).toBe('hour 10')
  })

  test('right to left, the left arrow goes on to the minutes', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'arabic')
    await page.keyboard.press('ArrowRight')
    expect(await focused(page)).toBe('hour 14')
    await page.keyboard.press('ArrowLeft')
    expect(await focused(page)).toBe('minute 30')
    await page.keyboard.press('ArrowRight')
    expect(await focused(page)).toBe('hour 14')
    expect(
      (await list(page, 'arabic', 'hour').boundingBox())!.x,
    ).toBeGreaterThan((await list(page, 'arabic', 'minute').boundingBox())!.x)
  })

  test('a key pressed right after opening is not lost', async ({
    page,
  }, info) => {
    test.skip(isPhone(info.project.name), 'for a keyboard')
    await load(page)
    // In one task: no event that comes later has put the focus in the lists.
    const at = await button(page, 'american').evaluate((el) => {
      ;(el as HTMLElement).click()
      return (document.activeElement as HTMLElement | null)?.dataset.value
    })
    expect(at).toBe('14')
  })

  test('one option of each list can be reached with Tab', async ({ page }) => {
    await load(page)
    await open(page, 'american')
    const stops = (name: 'hour' | 'minute') =>
      list(page, 'american', name)
        .locator('[tabindex="0"]')
        .evaluateAll((all) =>
          all.map((el) => (el as HTMLElement).dataset.value),
        )
    expect(await stops('hour')).toEqual(['14'])
    expect(await stops('minute')).toEqual(['30'])
    await page.keyboard.press('ArrowDown')
    expect(await stops('hour')).toEqual(['15'])
    await page.keyboard.press('Enter')
    expect(await stops('hour')).toEqual(['15'])
    expect(await stops('minute')).toEqual(['30'])
  })

  test('roles, names and states are those of two lists', async ({ page }) => {
    await load(page)
    const opened = await open(page, 'czech')
    const hours = opened.getByRole('listbox', { name: 'Hodina' })
    const minutes = opened.getByRole('listbox', { name: 'Minuta' })
    await expect(hours.getByRole('option')).toHaveCount(24)
    await expect(minutes.getByRole('option')).toHaveCount(12)
    await expect(hours.getByRole('option', { selected: true })).toHaveText('14')
    await expect(minutes.getByRole('option', { selected: true })).toHaveText(
      '30',
    )
    await expect(hour(page, 'czech', 9)).toHaveText('09')
    await expect(opened.getByRole('button', { name: 'Vymazat' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expectClosed(page, 'czech')
    await open(page, 'american')
    for (const [at, name] of [
      [0, '12 AM'],
      [9, '9 AM'],
      [12, '12 PM'],
      [14, '2 PM'],
    ] as const)
      await expect(hour(page, 'american', at)).toHaveAccessibleName(name)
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

test.describe('R-75: look', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`enough contrast; selected and unavailable differ by more than colour (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await load(page)
      const opened = await open(page, 'until')
      const surface = await style(opened, 'background-color')
      for (const selected of [
        hour(page, 'until', 14),
        minute(page, 'until', 30),
      ]) {
        const fill = await style(selected, 'background-color')
        expect(contrast(fill, surface)).toBeGreaterThanOrEqual(3)
        expect(
          contrast(await style(selected, 'color'), fill),
        ).toBeGreaterThanOrEqual(4.5)
      }
      for (const part of [
        hour(page, 'until', 12),
        opened.locator('.sf-time-lists__title').first(),
      ])
        expect(
          contrast(await style(part, 'color'), surface),
        ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(await style(button(page, 'until'), 'color'), surface),
      ).toBeGreaterThanOrEqual(3)
      expect(await style(hour(page, 'until', 8), 'text-decoration-line')).toBe(
        'line-through',
      )
      expect(await style(hour(page, 'until', 12), 'text-decoration-line')).toBe(
        'none',
      )
    })
  }

  test('in forced colours, only the selected options are filled, and none is boxed', async ({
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
    const other = hour(page, 'until', 12)
    const selected = hour(page, 'until', 14)
    expect(await style(other, 'border-top-color')).toBe(await system('Canvas'))
    expect(await style(selected, 'background-color')).toBe(
      await system('Highlight'),
    )
    expect(await style(selected, 'color')).toBe(await system('HighlightText'))
  })

  test('44px options, nothing wider than a 320px screen, and the lists scroll', async ({
    page,
  }) => {
    // Also low, as a phone on its side.
    for (const height of [700, 400]) {
      await page.setViewportSize({ width: 320, height })
      await load(page)
      const opened = await open(page, 'american')
      for (const part of [
        hour(page, 'american', 14),
        minute(page, 'american', 30),
        opened.getByRole('button', { name: 'Clear' }),
      ]) {
        const box = (await part.boundingBox())!
        // Firefox reports a 44px box as 43.99999 at some places on the page.
        expect(box.height).toBeGreaterThan(43.99)
        expect(box.width).toBeGreaterThan(43.99)
      }
      const sizes = await opened.evaluate((el) => ({
        wide: el.scrollWidth - el.clientWidth,
        page: document.documentElement.scrollWidth - innerWidth,
        left: el.getBoundingClientRect().left,
        right: el.getBoundingClientRect().right,
        lists: [...el.querySelectorAll('.sf-time-lists__list')].map(
          (list) =>
            list.scrollHeight > list.clientHeight &&
            list.scrollWidth <= list.clientWidth,
        ),
      }))
      expect(sizes.wide).toBeLessThanOrEqual(0)
      expect(sizes.page).toBeLessThanOrEqual(0)
      expect(sizes.left).toBeGreaterThanOrEqual(0)
      expect(sizes.right).toBeLessThanOrEqual(320)
      expect(sizes.lists).toEqual([true, true])
    }
  })

  test('choosing and moving in the lists does not scroll the page', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'american')
    const at = () =>
      page.evaluate(() => [scrollY, document.body.getBoundingClientRect().top])
    const before = await at()
    for (const key of ['End', 'Home', 'End', 'Enter', 'End', 'Home'])
      await page.keyboard.press(key)
    // `keepFocusClear()`, which the site's nav turns on, checks for the last time after 300 ms.
    await page.waitForTimeout(400)
    expect(await at()).toEqual(before)
    expect(await value(page, 'american')).toBe('23:30')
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
      await expect(opened.locator('.sf-time-lists')).toHaveCSS(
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
    for (const name of ['time', 'popover', 'dialog', 'field']) {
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
        ':root { --sf-time-lists-option-size: 3rem; --sf-time-lists-rows: 4; --sf-time-lists-selected-bg: rgb(0, 90, 60); --sf-time-lists-selected-color: rgb(255, 250, 200); --sf-time-lists-padding: 10px }',
    })
    const opened = await open(page, 'until')
    const selected = hour(page, 'until', 14)
    expect((await selected.boundingBox())!.height).toBe(48)
    expect(
      (await list(page, 'until', 'hour').boundingBox())!.height,
    ).toBeCloseTo(192, 1)
    expect(await style(selected, 'background-color')).toBe('rgb(0, 90, 60)')
    expect(await style(selected, 'color')).toBe('rgb(255, 250, 200)')
    const body = opened.locator(
      'xpath=self::*[contains(@class,"sf-time__popover")] | self::*/div[contains(@class,"sf-dialog__body")]',
    )
    expect(await style(body, 'padding-top')).toBe('10px')
  })

  test('the focused option has a ring, also the selected one', async ({
    page,
  }) => {
    await load(page)
    await open(page, 'until')
    await page.keyboard.press('ArrowDown')
    const other = hour(page, 'until', 15)
    expect(await style(other, 'outline-style')).toBe('solid')
    expect(await style(other, 'outline-width')).toBe('2px')
    await page.keyboard.press('ArrowUp')
    const selected = hour(page, 'until', 14)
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
