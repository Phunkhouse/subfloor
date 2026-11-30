import { expect, test, type Locator, type Page } from '@playwright/test'

// Search, date and time, suffix, hidden labels and early values: requirements R-59 to R-63 in
// docs/SPEC.md (no-JS in no-js.spec.ts).

/**
 * React has hydrated the demo, and its effects have run. Nothing else tells: `ssr` goes as React
 * starts, and the core's own script can set `data-state` on React's menus before that. Until then,
 * a change is an early one.
 */
const hydrated = (page: Page) =>
  expect(page.getByRole('region', { name: 'React demo' })).toHaveAttribute(
    'data-hydrated',
    '',
  )

async function load(page: Page) {
  await page.goto('/form-fields/')
  await hydrated(page)
  await expect(page.locator('html')).toHaveAttribute('data-sf-clear', '')
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

/** The clear button beside a search field. */
const clearOf = (page: Page, id: string) =>
  page.locator(`#${id} + .sf-field__clear`)

const size = async (locator: Locator) => {
  const { width, height } = (await locator.boundingBox())!
  return { width, height }
}

/** Opens the page with the demo's React code held back; returns what lets it load. */
async function holdReact(page: Page) {
  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  await page.route(/ReactFieldsDemo.*\.js/, async (route) => {
    await gate
    await route.continue()
  })
  await page.goto('/form-fields/', { waitUntil: 'commit' })
  await expect(page.locator('#react-odd-first')).toBeAttached()
  await expect(page.locator('astro-island[ssr]')).toHaveCount(1)
  return async () => {
    release()
    await hydrated(page)
  }
}

/** As the browser does, in the page itself: Playwright can wait for the held-back script. */
const enter = (page: Page, id: string, value: string) =>
  page.locator(`#${id}`).evaluate((el, next) => {
    ;(el as HTMLInputElement).value = next
    for (const type of ['input', 'change'])
      el.dispatchEvent(new Event(type, { bubbles: true }))
  }, value)

test('R-59: values entered before React hydrates are kept and reported once', async ({
  page,
}) => {
  const hydrate = await holdReact(page)
  const entered = {
    'react-query': 'carrots',
    'react-free': 'beans',
    'react-held': 'changed',
    'react-long': 'a note',
    'react-unit': 'pcs',
  }
  for (const [id, value] of Object.entries(entered))
    await enter(page, id, value)
  await hydrate()
  const log = page.locator('#react-fields-log')
  // Not to `onChange`, which would add "event carrots".
  await expect(log).toHaveText(
    'query carrots, free beans, held changed, note a note, unit pcs',
  )
  const expectKept = async () => {
    for (const [id, value] of Object.entries(entered))
      await expect(page.locator(`#${id}`)).toHaveValue(
        id === 'react-held' ? 'kept' : value,
      )
  }
  await expectKept()
  // Without the fix, the controlled ones were lost at the next render.
  await page.locator('#react-fields-render').click()
  await expect(page.locator('#react-fields-renders')).toHaveText('1')
  await expectKept()
  // The next change is an ordinary one.
  await page.locator('#react-long').fill('more')
  await expect(log).toHaveText(/unit pcs, note more$/)
})

test('R-59: an early value its parent ignores is taken back, though nothing renders again', async ({
  page,
}) => {
  const hydrate = await holdReact(page)
  await enter(page, 'react-ignored', 'other')
  await hydrate()
  await expect(page.locator('#react-ignored')).toHaveValue('same')
  await expect(page.locator('#react-fields-log')).toHaveText('none')
})

test('R-59: a value that the browser shows differently is not taken for a change', async ({
  page,
}) => {
  await load(page)
  // They do differ, or this proves nothing.
  await expect(page.locator('#react-odd-date')).toHaveValue('')
  await expect(page.locator('#react-odd-text')).toHaveValue('onetwo')
  await expect(page.locator('#react-odd-area')).toHaveValue('one\ntwo')
  expect(
    await page
      .locator('#react-odd-select')
      .evaluate((el: HTMLSelectElement) => el.value),
  ).not.toBe('none')
  await expect(page.locator('#react-odd-first')).toHaveValue('y')
  await expect(page.locator('#react-fields-log')).toHaveText('none')
})

test('R-59: a real early change to such a field is still reported', async ({
  page,
}) => {
  const hydrate = await holdReact(page)
  await enter(page, 'react-odd-date', '2026-12-24')
  await enter(page, 'react-odd-select', 'c')
  await hydrate()
  await expect(page.locator('#react-fields-log')).toHaveText(
    'odd-date 2026-12-24, odd-select c',
  )
  // Their parents keep their own value, so each shows what that gives.
  await expect(page.locator('#react-odd-date')).toHaveValue('')
  expect(
    await page
      .locator('#react-odd-select')
      .evaluate((el: HTMLSelectElement) => el.value),
  ).not.toBe('c')
})

for (const { id, value, log, shown, events } of [
  // `onChange` gets it too here: there is an event.
  {
    id: 'react-query',
    value: 'hi',
    log: 'query hi, event hi',
    shown: 'hi',
    events: 'together',
  },
  {
    id: 'react-free',
    value: 'hi',
    log: 'free hi',
    shown: 'hi',
    events: 'together',
  },
  {
    id: 'react-held',
    value: 'hi',
    log: 'held hi',
    shown: 'kept',
    events: 'together',
  },
  {
    id: 'react-long',
    value: 'hi',
    log: 'note hi',
    shown: 'hi',
    events: 'together',
  },
  {
    id: 'react-unit',
    value: 'pcs',
    log: 'unit pcs',
    shown: 'pcs',
    events: 'together',
  },
  // As the browser sends them: what React and the hook put off until later runs in between.
  {
    id: 'react-unit',
    value: 'pcs',
    log: 'unit pcs',
    shown: 'pcs',
    events: 'apart',
  },
  // Its parent keeps a value that is not among the options, so another one shows.
  {
    id: 'react-odd-select',
    value: 'c',
    log: 'odd-select c',
    shown: null,
    events: 'together',
  },
  {
    id: 'react-odd-select',
    value: 'c',
    log: 'odd-select c',
    shown: null,
    events: 'apart',
  },
])
  test(`R-59: ${id}: a change made while React hydrates is reported once (events ${events})`, async ({
    page,
  }) => {
    await page.addInitScript(
      ({ id, value, events }) => {
        const w = window as unknown as {
          midway?: boolean
          setImmediate: (callback: () => void) => void
        }
        // React lets others run once 5 ms have passed: now after a few steps. Not 5 ms for each
        // look at the clock: it would stop before its first step, until it gives up after 5 s.
        const now = performance.now.bind(performance)
        let extra = 0
        performance.now = () => now() + (w.midway ? extra : (extra += 1))

        // React's scheduler starts each turn with this, where a page has it. So the change below
        // always comes between two turns, whatever the machine does.
        const { port1, port2 } = new MessageChannel()
        const turns: (() => void)[] = []
        w.setImmediate = (turn) => {
          turns.push(turn)
          port2.postMessage(null)
        }
        port1.onmessage = () => {
          // In a task of its own, so that its events are over before React's next turn.
          if (w.midway === undefined && change()) port2.postMessage(null)
          else turns.shift()?.()
        }

        const hydrated = (el: Element | null) =>
          !!el && Object.keys(el).some((key) => key.startsWith('__reactFiber'))
        /** Once React has reached this field; tells whether it did anything. */
        const change = () => {
          const el = document.getElementById(id) as HTMLInputElement | null
          if (!el || !hydrated(el)) return false
          // And not yet the last one.
          const last = document.getElementById('react-fields-render')
          w.midway = !!last && !hydrated(last)
          const send = (type: string) =>
            el.dispatchEvent(new Event(type, { bubbles: true }))
          // The browser's own setter, as when a person changes it.
          Object.getOwnPropertyDescriptor(
            Object.getPrototypeOf(el),
            'value',
          )!.set!.call(el, value)
          send('input')
          if (events === 'together') send('change')
          else
            void Promise.resolve()
              .then(() => {})
              .then(() => {})
              .then(() => send('change'))
          return true
        }
      },
      { id, value, events },
    )
    await load(page)
    // Or this proves nothing.
    expect(
      await page.evaluate(
        () => (window as unknown as { midway?: boolean }).midway,
      ),
    ).toBe(true)
    const output = page.locator('#react-fields-log')
    await expect(output).toHaveText(log)
    await page.locator('#react-fields-render').click()
    await expect(page.locator('#react-fields-renders')).toHaveText('1')
    await expect(output).toHaveText(log)
    const control = page.locator(`#${id}`)
    if (shown !== null) await expect(control).toHaveValue(shown)
    else await expect(control).not.toHaveValue(value)

    // Once that is over, the same value is a new change.
    if (id === 'react-odd-select') {
      await control.selectOption(value)
      await expect(output).toHaveText(`${log}, ${log}`)
    } else if (id === 'react-held') {
      await control.fill(value)
      await expect(output).toHaveText(`${log}, ${log}`)
    }
  })

test('R-59: every later change is reported once, beside `onChange`', async ({
  page,
}) => {
  await load(page)
  await page.locator('#react-query').fill('a')
  await page.locator('#react-long').fill('b')
  await page.locator('#react-unit').selectOption('pcs')
  await page.locator('#react-held').fill('c')
  await expect(page.locator('#react-fields-log')).toHaveText(
    'event a, query a, note b, unit pcs, held c',
  )
  await expect(page.locator('#react-held')).toHaveValue('kept')
})

test('R-60: the clear button shows only with text that can be changed', async ({
  page,
}) => {
  await load(page)
  const search = page.locator('#search')
  const clear = clearOf(page, 'search')
  await expect(search).toHaveRole('searchbox')
  await expect(clear).toBeHidden()
  await search.fill('x')
  await expect(clear).toBeVisible()
  await expect(clear).toHaveAccessibleName('Clear the search')
  await search.fill('')
  await expect(clear).toBeHidden()

  await expect(clearOf(page, 'search-plain')).toBeVisible()
  await expect(clearOf(page, 'search-plain')).toHaveAccessibleName('Clear')
  for (const id of ['search-disabled', 'search-readonly'])
    await expect(clearOf(page, id)).toBeHidden()
  // No other field has one.
  await expect(page.locator('#date-filled + .sf-field__clear')).toHaveCount(0)
})

test('R-60: it clears the field, sends input and change, and gives focus back', async ({
  page,
}) => {
  await load(page)
  const search = page.locator('#search-plain')
  await search.evaluate((el) => {
    const w = window as unknown as { seen: string[] }
    w.seen = []
    for (const type of ['input', 'change'])
      document.addEventListener(type, (event) => {
        if (event.target === el)
          w.seen.push(`${type}:${(el as HTMLInputElement).value}`)
      })
  })
  await clearOf(page, 'search-plain').click()
  await expect(search).toHaveValue('')
  await expect(search).toBeFocused()
  await expect(clearOf(page, 'search-plain')).toBeHidden()
  expect(
    await page.evaluate(() => (window as unknown as { seen: string[] }).seen),
  ).toEqual(['input:', 'change:'])
})

test('R-60: it is a button for the keyboard too, and sends no form', async ({
  page,
}) => {
  await load(page)
  await page.locator('#search').fill('x')
  await clearOf(page, 'search').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#search')).toHaveValue('')
  await expect(page.locator('#search')).toBeFocused()
  await expect(page).toHaveURL(/\/form-fields\/$/)
})

test('R-60: React hears of it once, controlled or not; a parent that keeps its value does', async ({
  page,
}) => {
  await load(page)
  await page.locator('#react-query').fill('a')
  await page.locator('#react-free').fill('b')
  for (const id of ['react-query', 'react-free', 'react-held'])
    await clearOf(page, id).click()
  // Empty, with a placeholder and without one.
  for (const id of ['react-query', 'react-free'])
    await expect(clearOf(page, id)).toBeHidden()
  await expect(page.locator('#react-fields-log')).toHaveText(
    'event a, query a, free b, event , query , free , held',
  )
  await page.locator('#react-fields-render').click()
  await expect(page.locator('#react-fields-renders')).toHaveText('1')
  await expect(page.locator('#react-query')).toHaveValue('')
  await expect(page.locator('#react-free')).toHaveValue('')
  await expect(page.locator('#react-held')).toHaveValue('kept')
})

test('R-60: a press that the page cancelled clears nothing', async ({
  page,
}) => {
  await load(page)
  await clearOf(page, 'search-plain').evaluate((button) =>
    button.addEventListener('click', (event) => event.preventDefault()),
  )
  await clearOf(page, 'search-plain').click()
  await expect(page.locator('#search-plain')).toHaveValue('carrots')
})

test('R-60: 44px to press, inside the field, and never over its text', async ({
  page,
}) => {
  await load(page)
  for (const id of ['search-plain', 'narrow-search', 'react-held']) {
    const clear = clearOf(page, id)
    expect(await size(clear), id).toEqual({ width: 44, height: 44 })
    const button = (await clear.boundingBox())!
    const field = (await page.locator(`#${id}`).boundingBox())!
    expect(button.x + button.width, id).toBeCloseTo(field.x + field.width, 0)
    expect(button.y, id).toBeCloseTo(field.y, 0)
    expect(await style(page.locator(`#${id}`), 'padding-right'), id).toBe(
      '44px',
    )
  }
  const clear = clearOf(page, 'search-plain')
  await clear.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  // WebKit's Tab skips buttons.
  if (await clear.evaluate((el) => el === document.activeElement))
    expect(await style(clear, 'outline-style')).toBe('solid')
})

test('R-60: only one clear button: the browser’s goes once the script runs', async ({
  page,
}, info) => {
  test.skip(
    !info.project.name.includes('webkit'),
    'only WebKit always draws its own',
  )
  await load(page)
  const search = page.locator('#search-plain')
  const own = clearOf(page, 'search-plain')
  // Without the kit's button and its room, so that only the browser's could be left.
  await page.addStyleTag({
    content:
      '.sf-field__clear { display: none !important } .sf-field__control { padding-inline: 12px !important; caret-color: transparent }',
  })
  await expect(own).toBeHidden()
  const picture = async () => {
    const box = (await search.boundingBox())!
    return page.screenshot({
      clip: { x: box.x + box.width - 40, y: box.y + 4, width: 30, height: 36 },
    })
  }
  await search.scrollIntoViewIfNeeded()
  const hidden = await picture()
  await page.evaluate(() =>
    document.documentElement.removeAttribute('data-sf-clear'),
  )
  expect((await picture()).equals(hidden)).toBe(false)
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

for (const media of [
  { colorScheme: 'light' },
  { colorScheme: 'dark' },
  { forcedColors: 'active' },
] as const) {
  test(`R-60, R-62: the clear button and suffix have enough contrast (${Object.values(media)[0]})`, async ({
    page,
  }) => {
    await page.emulateMedia(media)
    await load(page)
    const background = await style(
      page.locator('#search-plain'),
      'background-color',
    )
    expect(
      contrast(await style(clearOf(page, 'search-plain'), 'color'), background),
    ).toBeGreaterThanOrEqual(3)
    expect(
      contrast(
        await style(page.locator('#budget-suffix'), 'color'),
        await style(page.locator('#kinds'), 'background-color'),
      ),
    ).toBeGreaterThanOrEqual(4.5)
  })
}

test('R-61: date and time are native, as tall as other fields, with the text at the start', async ({
  page,
}) => {
  await load(page)
  const height = (await size(page.locator('#name'))).height
  expect(height).toBe(44)
  for (const [id, type] of [
    ['date', 'date'],
    ['date-filled', 'date'],
    ['time', 'time'],
    ['narrow-date', 'date'],
    ['react-odd-date', 'date'],
  ] as const) {
    const field = page.locator(`#${id}`)
    await expect(field).toHaveAttribute('type', type)
    expect((await size(field)).height, id).toBe(height)
    // iOS needs these three to keep the field inside its place, with its text at the start.
    expect(await style(field, 'appearance'), id).toBe('none')
    expect(await style(field, 'max-width'), id).toBe('100%')
    expect(await style(field, 'text-align'), id).toBe('start')
  }
  expect((await size(page.locator('#narrow-date'))).width).toBe(160)
  await page.locator('#date').fill('2026-12-24')
  await expect(page.locator('#date')).toHaveValue('2026-12-24')
})

test('R-61: they still grow with larger text', async ({ page }) => {
  await load(page)
  await page.addStyleTag({ content: ':root { --sf-field-font-size: 40px }' })
  for (const id of ['date', 'time'])
    expect((await size(page.locator(`#${id}`))).height, id).toBeGreaterThan(50)
})

test('R-62: a suffix describes the field, after its hint and before its error', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('#budget')).toHaveAccessibleName('Monthly budget')
  await expect(page.locator('#budget')).toHaveAccessibleDescription(
    /^Reported costs only\. Kč (! ?)?Enter a number\. You can change it later\.$/,
  )
  await expect(page.locator('#react-limit')).toHaveAccessibleDescription(
    'For each order. kg',
  )
  await expect(page.locator('#name')).not.toHaveAttribute(
    'aria-describedby',
    /suffix/,
  )
})

test('R-62: it is beside the field, and below it where there is no room', async ({
  page,
}) => {
  await load(page)
  const place = async (id: string) => ({
    field: (await page.locator(`#${id}`).boundingBox())!,
    suffix: (await page.locator(`#${id}-suffix`).boundingBox())!,
  })
  for (const id of ['budget', 'full-suffix', 'react-limit']) {
    const { field, suffix } = await place(id)
    expect(suffix.x - (field.x + field.width), id).toBeCloseTo(8, 0)
    expect(suffix.y, id).toBeGreaterThan(field.y)
    expect(suffix.y + suffix.height, id).toBeLessThan(field.y + field.height)
  }
  // A field that is not short takes the room that is left.
  const full = await place('full-suffix')
  const row = (await page
    .locator('.sf-field__row:has(> #full-suffix)')
    .boundingBox())!
  expect(full.suffix.x + full.suffix.width).toBeCloseTo(row.x + row.width, 0)

  const { field, suffix } = await place('narrow-suffix')
  expect(suffix.y).toBeGreaterThanOrEqual(field.y + field.height)
  expect(suffix.width).toBeLessThanOrEqual(160)
})

test('R-62: a short field is as wide as its token, with or without a suffix', async ({
  page,
}) => {
  await load(page)
  const ids = ['short', 'budget', 'narrow-suffix', 'react-limit']
  for (const id of ids)
    expect((await size(page.locator(`#${id}`))).width, id).toBe(96)
  await page.addStyleTag({
    content: ':root { --sf-field-short-width: 120px }',
  })
  for (const id of ids)
    expect((await size(page.locator(`#${id}`))).width, id).toBe(120)
})

test('R-63: a hidden label takes no room, and is still the name', async ({
  page,
}) => {
  await load(page)
  for (const [id, name] of [
    ['search', 'Find a service'],
    ['hidden-select', 'Delivery day'],
    ['hidden-area', 'Message'],
    ['react-query', 'Find a service'],
    ['react-unit', 'Unit'],
  ] as const) {
    const control = page.locator(`#${id}`)
    await expect(control).toHaveAccessibleName(name)
    const label = page.locator(`label[for="${id}"]`)
    expect(await size(label), id).toEqual({ width: 1, height: 1 })
    expect(await style(label, 'clip-path'), id).toContain('inset')
    const field = page.locator(`.sf-field:has(#${id})`)
    expect((await field.boundingBox())!.y, id).toBeCloseTo(
      (await control.boundingBox())!.y,
      0,
    )
    // It is inside its field, so it cannot make something around it scroll.
    expect(await style(field, 'position'), id).toBe('relative')
  }
  expect(
    (await size(page.locator('label[for="date"]'))).height,
  ).toBeGreaterThan(15)
})

test('R-60 to R-62: nothing is wider than a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll('.sf-field, .sf-field *')]
        .filter((el) => !el.closest('option, optgroup'))
        .filter(
          (el) =>
            el.getBoundingClientRect().right >
            document.documentElement.clientWidth,
        )
        .map((el) => el.id || el.className),
    ),
  ).toEqual([])
})
