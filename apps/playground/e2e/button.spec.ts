import { createRequire } from 'node:module'
import { join } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { wordsOffIcon } from './ink'

// Button and ButtonLink: requirements R-42 to R-47, R-132, R-136, R-157, R-159, R-164 to R-166, R-172 and R-187 in docs/SPEC.md (no-JS in no-js.spec.ts;
// useLinkStatus, production and Strict Mode in apps/next-fixture).

const VARIANTS = ['secondary', 'primary', 'quiet', 'danger'] as const

async function load(page: Page) {
  await page.goto('/button/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  // React has run its effects, too.
  await page.waitForTimeout(100)
}

/**
 * Holds the page's timers of exactly this delay until `release()`; later ones then run at once. So
 * work never ends before the test says so, however slow the machine. Call it before `load`.
 * `started()` is how many were held.
 */
async function holdTimers(page: Page, delay: number) {
  await page.addInitScript((held) => {
    const real = window.setTimeout
    const runs: (() => void)[] = []
    const w = window as unknown as { started: number; release: () => void }
    let open = false
    w.started = 0
    w.release = () => {
      open = true
      for (const run of runs.splice(0)) run()
    }
    window.setTimeout = ((run: () => void, ms?: number, ...rest: unknown[]) => {
      if (ms !== held) return real(run, ms, ...rest)
      w.started++
      if (open) return real(run, 0)
      runs.push(run)
      return -1
    }) as typeof window.setTimeout
  }, delay)
  return {
    started: () =>
      page.evaluate(() => (window as unknown as { started: number }).started),
    release: () =>
      page.evaluate(() =>
        (window as unknown as { release: () => void }).release(),
      ),
  }
}

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )

const size = (locator: Locator) =>
  locator.evaluate((el) => {
    const { width, height } = el.getBoundingClientRect()
    return { width, height }
  })

/** Makes a button busy as a script on the page would, without the core's helper. */
const setBusy = (page: Page, id: string, busy = true) =>
  page.locator(`#${id}`).evaluate((button, on) => {
    for (const name of ['aria-busy', 'aria-disabled'])
      if (on) button.setAttribute(name, 'true')
      else button.removeAttribute(name)
  }, busy)

/** Busy at this moment. Not a retrying `expect`, which the button's own timer would satisfy. */
const isBusy = (locator: Locator) =>
  locator.evaluate(
    (el) => el.hasAttribute('aria-busy') || el.hasAttribute('aria-disabled'),
  )

test('R-42: Button is a button that submits nothing by itself, ButtonLink a link', async ({
  page,
}) => {
  await load(page)
  for (const id of ['secondary', 'script', 'react-save'])
    await expect(page.locator(`button#${id}`)).toHaveAttribute('type', 'button')
  // `busyOnSubmit` is for a form.
  await expect(page.locator('button#send')).toHaveAttribute('type', 'submit')
  for (const name of ['A link', 'Primary link', 'Next page'])
    await expect(page.getByRole('link', { name })).toHaveAttribute('href', /./)
  await page.getByRole('link', { name: 'Primary link' }).click()
  await expect(page).toHaveURL(/\?linked$/)
})

/** Counts the submits of the demo form, which then stays on the page. */
async function countSubmits(page: Page) {
  await page.locator('#demo-form').evaluate((form) => {
    const w = window as unknown as { submits: string[] }
    w.submits = []
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      w.submits.push((event as SubmitEvent).submitter?.id ?? 'none')
    })
  })
  return () =>
    page.evaluate(() => (window as unknown as { submits: string[] }).submits)
}

test('R-43: no press or submit gets through a busy button, and others still work', async ({
  page,
}) => {
  await load(page)
  const submits = await countSubmits(page)
  const send = page.locator('#send')
  await setBusy(page, 'send')

  // force: Playwright waits for an aria-disabled button to become enabled.
  await send.click({ force: true })
  await send.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Space')
  await expect(send).toBeFocused()
  await page.locator('#field').focus()
  await page.keyboard.press('Enter')
  await page.evaluate(() => {
    const form = document.querySelector<HTMLFormElement>('#demo-form')!
    form.requestSubmit()
    form.requestSubmit(document.querySelector<HTMLButtonElement>('#send'))
  })
  expect(await submits()).toEqual([])

  await page.locator('#draft').click()
  expect(await submits()).toEqual(['draft'])
  // Not busy any more: all of it works again.
  await setBusy(page, 'send', false)
  await send.click()
  expect(await submits()).toEqual(['draft', 'send'])
})

test('R-43: a busy submit button outside its form blocks it, one of another form does not', async ({
  page,
}) => {
  await load(page)
  const submits = await countSubmits(page)
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<button id="outside" class="sf-button" form="demo-form" aria-busy="true"></button>
       <form><button class="sf-button" aria-busy="true"></button></form>`,
    )
  })
  const request = () =>
    page
      .locator('#demo-form')
      .evaluate((form: HTMLFormElement) => form.requestSubmit())
  await request()
  expect(await submits()).toEqual([])
  await page.locator('#outside').evaluate((button) => button.remove())
  await request()
  expect(await submits()).toEqual(['none'])
})

test("R-43: it keeps a busy button's click from the page, React and a popover", async ({
  page,
}) => {
  await load(page)
  await page.locator('#plain').click()
  await expect(page.locator('#presses')).toHaveText('1')
  await setBusy(page, 'plain')
  await page.locator('#plain').click({ force: true })
  await page.locator('#plain .sf-button__spinner').click({ force: true })
  await expect(page.locator('#presses')).toHaveText('1')

  await setBusy(page, 'opens')
  await page.locator('#opens').click({ force: true })
  await expect(page.locator('#opened')).toBeHidden()

  await page.locator('#react-held').click()
  await page.locator('#react-hold').click()
  const held = page.locator('#react-held')
  await expect(held).toHaveAttribute('aria-busy', 'true')
  expect(await held.evaluate((el: HTMLButtonElement) => el.disabled)).toBe(
    false,
  )
  await expect(held).toHaveAttribute('aria-disabled', 'true')
  await held.click({ force: true })
  await expect(page.locator('#react-held-presses')).toHaveText('1')
})

test("R-43: a project's own busy button is left alone", async ({ page }) => {
  await load(page)
  await page.evaluate(() => {
    const own = document.createElement('button')
    own.id = 'own'
    own.setAttribute('aria-busy', 'true')
    own.addEventListener('click', () => (own.textContent = 'pressed'))
    document.querySelector('main')!.prepend(own)
    own.click()
  })
  await expect(page.locator('#own')).toHaveText('pressed')
})

test('R-43: quick real presses run the work once, by click and by form action', async ({
  page,
}) => {
  // The work is still running for every press, so a second start is a press that got through.
  const work = await holdTimers(page, 600)
  await load(page)
  const save = page.locator('#react-save')
  await save.dblclick({ force: true })
  await expect(save).toHaveAttribute('aria-busy', 'true')
  await expect(page.locator('#react-saves')).toHaveText('1')
  expect(await work.started()).toBe(1)

  const send = page.locator('#react-send')
  await send.dblclick({ force: true })
  await expect(send).toHaveAttribute('aria-busy', 'true')
  await page.locator('#react-field').focus()
  await page.keyboard.press('Enter')
  // React would start a second send only after the first: let them all end, then count.
  await work.release()
  await expect(send).not.toHaveAttribute('aria-busy')
  await page.waitForTimeout(300)
  expect(await work.started()).toBe(2)
  await expect(page.locator('#react-sends')).toHaveText('1')
  await expect(page.locator('#react-saves')).toHaveText('1')
})

test('R-43: a React button keeps focus as it becomes busy, and after', async ({
  page,
}) => {
  const work = await holdTimers(page, 600)
  await load(page)
  const save = page.locator('#react-save')
  await save.focus()
  await page.keyboard.press('Enter')
  await expect(save).toHaveAttribute('aria-busy', 'true')
  await expect(save).toBeFocused()
  await work.release()
  await expect(save).not.toHaveAttribute('aria-busy')
  await expect(save).toBeFocused()
})

test('R-44: a busy label is shown, is the name, and changes no size', async ({
  page,
}) => {
  await holdTimers(page, 600)
  await load(page)
  for (const [id, idle, busy] of [
    ['script', 'Work', 'Working on it…'],
    ['react-save', 'Save', 'Saving the changes…'],
  ] as const) {
    const button = page.locator(`#${id}`)
    const before = await size(button)
    await expect(button).toHaveAccessibleName(idle)
    if (id === 'script') await setBusy(page, id)
    else await button.click()
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toHaveAccessibleName(busy)
    await expect(button.locator('.sf-button__label')).toBeHidden()
    const label = button.locator('.sf-button__busy-label')
    await expect(label).toBeVisible()
    // Inside the button: the room for it is always there.
    const [outer, inner] = [
      await button.boundingBox(),
      await label.boundingBox(),
    ]
    expect(inner!.x).toBeGreaterThanOrEqual(outer!.x)
    expect(inner!.x + inner!.width).toBeLessThanOrEqual(outer!.x + outer!.width)
    expect(await size(button)).toEqual(before)
  }
})

test('R-44: without a busy label, the name and size stay while the spinner shows', async ({
  page,
}) => {
  await load(page)
  for (const [id, name] of [
    ['plain', 'Without a busy label'],
    ['icon', 'Add'],
  ] as const) {
    const button = page.locator(`#${id}`)
    const spinner = button.locator('.sf-button__spinner')
    const before = await size(button)
    await expect(spinner).toBeHidden()
    await setBusy(page, id)
    await expect(spinner).toBeVisible()
    await expect(button).toHaveAccessibleName(name)
    expect(await style(button.locator('.sf-button__label'), 'opacity')).toBe(
      '0',
    )
    expect(await size(button)).toEqual(before)
  }
})

test('R-44: the spinner turns, but not under reduced motion', async ({
  page,
}) => {
  await load(page)
  const spinner = page.locator('#plain .sf-button__spinner')
  expect(await style(spinner, 'animation-name')).toBe('sf-button-spin')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await style(spinner, 'animation-name')).toBe('none')
  expect(await style(page.locator('#plain'), 'transition-duration')).toBe('0s')
})

/** Sends the demo form into a frame, so the page stays, as with a download. */
async function keepPage(page: Page) {
  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<iframe name="away"></iframe>',
    )
    document.querySelector<HTMLFormElement>('#demo-form')!.target = 'away'
  })
}

test('R-45: busyOnSubmit makes the pressed button busy, and its value is sent', async ({
  page,
}) => {
  await holdTimers(page, 3000)
  await load(page)
  await keepPage(page)
  const send = page.locator('#send')
  const request = page.waitForRequest(/act=/)
  await send.click()
  expect((await request).url()).toContain('note=Hello&act=send')
  await expect(send).toHaveAttribute('aria-busy', 'true')
  await expect(send).toHaveAttribute('aria-disabled', 'true')
  await expect(send).toBeEnabled({ enabled: false })
  expect(await send.evaluate((el: HTMLButtonElement) => el.disabled)).toBe(
    false,
  )
  await expect(page.locator('#draft')).not.toHaveAttribute('aria-busy')
})

test('R-45: Enter in a field makes the form its default button busy', async ({
  page,
}) => {
  await holdTimers(page, 3000)
  await load(page)
  await keepPage(page)
  await page.locator('#field').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#send')).toHaveAttribute('aria-busy', 'true')
})

test('R-45: a page that stays gets its button back after the time it set', async ({
  page,
}) => {
  // Only a timer of exactly the demo's 3 seconds is held.
  const timer = await holdTimers(page, 3000)
  await load(page)
  await keepPage(page)
  const send = page.locator('#send')
  await send.click()
  await expect(send).toHaveAttribute('aria-busy', 'true')
  expect(await timer.started()).toBe(1)
  await timer.release()
  expect(await isBusy(send)).toBe(false)
})

test('R-45: without a time, or with a wrong one, it is 10 seconds', async ({
  page,
}) => {
  await load(page)
  await keepPage(page)
  for (const value of ['', 'soon', '-5']) {
    const delay = await page.evaluate((time) => {
      const button = document.querySelector<HTMLButtonElement>('#send')!
      button.dataset.sfBusyOnSubmit = time
      for (const name of ['aria-busy', 'aria-disabled'])
        button.removeAttribute(name)
      const real = window.setTimeout
      let found = 0
      window.setTimeout = ((run: () => void, ms: number) => {
        found = ms
        return real(run, ms)
      }) as typeof window.setTimeout
      button.form!.requestSubmit(button)
      window.setTimeout = real
      return found
    }, value)
    expect(delay, `"${value}"`).toBe(10_000)
  }
})

test('R-45: a page shown again as it was gets its button back', async ({
  page,
}) => {
  // Headless browsers do not keep pages for Back here, so the event they would send is sent by hand.
  await holdTimers(page, 3000)
  await load(page)
  await keepPage(page)
  const send = page.locator('#send')
  await send.click()
  await expect(send).toHaveAttribute('aria-busy', 'true')
  const show = (persisted: boolean) =>
    page.evaluate(
      (value) =>
        window.dispatchEvent(
          new PageTransitionEvent('pageshow', { persisted: value }),
        ),
      persisted,
    )
  // A page that loads, rather than comes back, has nothing to give back.
  await show(false)
  expect(await isBusy(send)).toBe(true)
  await show(true)
  expect(await isBusy(send)).toBe(false)
})

test('R-45: in plain HTML, an older timer never ends a newer busy state', async ({
  page,
}) => {
  await page.route('**/plain-button.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><title>Plain</title>
        <iframe name="away"></iframe>
        <form target="away" action="/button/">
          <button id="send" class="sf-button" data-sf-busy-on-submit>Send</button>
        </form>
        <script type="module">
          import * as core from '/core-ui.js'
          core.initButtons()
          window.core = core
        </script>`,
    }),
  )
  await page.route('**/core-ui.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      path: join(import.meta.dirname, '../../../packages/core/dist/ui.js'),
    }),
  )
  // Timers of 10 seconds by id, as the browser keeps them, run by hand.
  await page.addInitScript(() => {
    const { setTimeout: set, clearTimeout: clear } = window
    const timers = new Map<number, () => void>()
    let id = 1_000_000
    Object.assign(window, {
      timers,
      setTimeout: (run: () => void, ms?: number) =>
        ms === 10_000 ? (timers.set(++id, run), id) : set(run, ms),
      clearTimeout: (timer?: number) => {
        if (!timers.delete(timer ?? 0)) clear(timer)
      },
    })
  })
  await page.goto('/plain-button.html')
  await page.waitForFunction(() => 'core' in window)
  const result = await page.evaluate(() => {
    const { core, timers } = window as unknown as {
      core: { setButtonBusy(button: HTMLButtonElement, busy: boolean): void }
      timers: Map<number, () => void>
    }
    const button = document.querySelector<HTMLButtonElement>('#send')!
    const busy = () => button.getAttribute('aria-busy') === 'true'
    const submit = () => button.form!.requestSubmit(button)

    // A script takes over after the submit: only the script ends it.
    submit()
    const started = busy() && timers.size === 1
    core.setButtonBusy(button, true)
    for (const run of [...timers.values()]) run()
    const keptByScript = busy()
    core.setButtonBusy(button, false)
    timers.clear()

    // Sent, made usable without the core, and sent again: only the last timer is left.
    submit()
    for (const name of ['aria-busy', 'aria-disabled'])
      button.removeAttribute(name)
    submit()
    return { started, keptByScript, waiting: timers.size, busyAgain: busy() }
  })
  expect(result).toEqual({
    started: true,
    keptByScript: true,
    waiting: 1,
    busyAgain: true,
  })
})

test('R-45: not for a form that script handles, or one that closes its dialog', async ({
  page,
}) => {
  await load(page)
  await page.evaluate(() => {
    const form = document.querySelector<HTMLFormElement>('#demo-form')!
    form.addEventListener('submit', (event) => event.preventDefault(), {
      once: true,
    })
  })
  const send = page.locator('#send')
  await send.click()
  expect(await isBusy(send)).toBe(false)

  await page.evaluate(() => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<dialog id="d"><form method="dialog"><button id="done" class="sf-button" data-sf-busy-on-submit>Done</button></form></dialog>`,
    )
    document.querySelector<HTMLDialogElement>('#d')!.showModal()
  })
  await page.locator('#done').click()
  await expect(page.locator('#d')).toBeHidden()
  expect(await isBusy(page.locator('#done'))).toBe(false)
})

test('R-46: a loading link shows it and is never blocked', async ({ page }) => {
  await load(page)
  const link = page.locator('#react-link')
  const before = await size(link)
  await link.click()
  await expect(link).toHaveAttribute('aria-busy', 'true')
  await expect(link).toHaveAccessibleName('Next page')
  await expect(link.locator('.sf-button__spinner')).toBeVisible()
  expect(await size(link)).toEqual(before)
  await expect(link).not.toHaveAttribute('aria-disabled')
  // Still a link that works.
  await page.evaluate(() => history.replaceState(null, '', '/button/'))
  await link.click()
  await expect(page).toHaveURL(/#react-link$/)

  // A marker inside does the same, for next/link.
  const plain = page.locator('#link')
  await expect(plain.locator('.sf-button__spinner')).toBeHidden()
  await plain
    .locator('.sf-button__label')
    .evaluate((el) =>
      el.insertAdjacentHTML(
        'beforeend',
        '<span data-sf-pending hidden></span>',
      ),
    )
  await expect(plain.locator('.sf-button__spinner')).toBeVisible()
  await plain.click()
  await expect(page).toHaveURL(/\?linked$/)
})

/** The colour as drawn, on the page's own background: [r, g, b]. */
const drawn = (locator: Locator, property: string) =>
  locator.evaluate((el, name) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d')!
    const paint = (colour: string) => {
      context.fillStyle = colour
      context.fillRect(0, 0, 1, 1)
    }
    const { getPropertyValue } = CSSStyleDeclaration.prototype
    const read = (target: Element, what: string) =>
      getPropertyValue.call(getComputedStyle(target), what)
    paint(read(document.documentElement, 'background-color'))
    if (name !== 'page') {
      paint(read(el, 'background-color'))
      if (name !== 'background-color') paint(read(el, name))
    }
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
  }, property)

/** WCAG contrast of two drawn colours. */
function contrast(a: number[], b: number[]): number {
  const luminance = (colour: number[]) => {
    const [r, g, bl] = colour.map((part) => {
      const c = part / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-47: words and edges have enough contrast, also hovered and pressed (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await load(page)
    for (const variant of VARIANTS) {
      const button = page.locator(`#${variant}`)
      const rest = await drawn(button, 'background-color')
      const check = async (state: string) => {
        const background = await drawn(button, 'background-color')
        expect(
          contrast(await drawn(button, 'color'), background),
          `${variant}, ${state}: words`,
        ).toBeGreaterThanOrEqual(4.5)
        return background
      }
      await check('at rest')
      if (variant !== 'quiet')
        expect(
          contrast(
            await drawn(button, 'border-top-color'),
            await drawn(button, 'page'),
          ),
          `${variant}: edge`,
        ).toBeGreaterThanOrEqual(3)

      // Phones have no pointer to hover with.
      if (info.project.name.startsWith('mobile-')) continue
      await button.hover()
      const hovered = await check('hovered')
      expect(hovered, `${variant}: hover shows`).not.toEqual(rest)
      await page.mouse.down()
      const pressed = await check('pressed')
      expect(pressed, `${variant}: a press shows`).not.toEqual(hovered)
      await page.mouse.up()
      await page.mouse.move(0, 0)
    }
  })
}

test("R-132: a quiet button's own resting background, and hover and pressed step from it", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  // Unset: no background, as before.
  await expect(page.locator('#quiet')).toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0)',
  )
  /** `colour` resolved and drawn on the page inside `where`, so its custom properties count. */
  const expected = (where: Locator, colour: string) =>
    where.evaluate((el, value) => {
      const probe = document.createElement('i')
      probe.style.backgroundColor = value
      el.append(probe)
      const resolved = getComputedStyle(probe).backgroundColor
      probe.remove()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const context = canvas.getContext('2d')!
      context.fillStyle = getComputedStyle(
        document.documentElement,
      ).backgroundColor
      context.fillRect(0, 0, 1, 1)
      context.fillStyle = resolved
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
    }, colour)
  // A press here is a click: keep the links from leaving the page.
  await page.evaluate(() =>
    document.addEventListener('click', (event) => event.preventDefault(), {
      capture: true,
    }),
  )
  const step = (share: number) =>
    `color-mix(in srgb, var(--sf-button-quiet-bg), var(--_color) ${share}%)`
  for (const [id, pointAt] of [
    ['quiet-ground', 'quiet-ground'],
    ['quiet-ground-link', 'quiet-ground-link'],
    ['quiet-ground-look', 'quiet-ground-row'],
  ] as const) {
    const button = page.locator(`#${id}`)
    const rest = await drawn(button, 'background-color')
    expect(rest, `${id}: at rest`).toEqual(
      await expected(button, 'var(--sf-button-quiet-bg)'),
    )
    expect(rest, `${id}: not the page`).not.toEqual(await drawn(button, 'page'))
    // Phones have no pointer to hover with.
    if (info.project.name.startsWith('mobile-')) continue
    await page.locator(`#${pointAt}`).hover()
    expect(await drawn(button, 'background-color'), `${id}: hovered`).toEqual(
      await expected(button, step(8)),
    )
    await page.mouse.down()
    expect(await drawn(button, 'background-color'), `${id}: pressed`).toEqual(
      await expected(button, step(14)),
    )
    // Let go in place (WebKit keeps a press let go elsewhere active); the click follows no link.
    await page.mouse.up()
    await page.mouse.move(0, 0)
  }
})

test('R-47: focus and disabled are visible, at least 44px, and nothing too wide on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await load(page)
  // A text button's touch target is a box over its words (R-165), not its own size.
  for (const button of await page
    .locator("main .sf-button:not([data-variant='text'])")
    .all()) {
    const { width, height } = await size(button)
    expect(height).toBeGreaterThanOrEqual(44)
    expect(width).toBeGreaterThanOrEqual(44)
  }
  const wide = await page.evaluate(() =>
    [...document.querySelectorAll('main .sf-button')]
      .filter(
        (el) =>
          el.getBoundingClientRect().right >
          document.documentElement.clientWidth,
      )
      .map((el) => el.id),
  )
  expect(wide).toEqual([])
  const icon = await size(page.locator('#icon'))
  expect(icon.width).toBe(icon.height)

  for (const variant of VARIANTS) {
    const disabled = page.locator(`#disabled-${variant}`)
    await expect(disabled).toBeDisabled()
    expect(await style(disabled, 'border-top-style')).toBe('dashed')
    expect(await style(disabled, 'opacity')).toBe('0.6')
  }
  await page.locator('#secondary').focus()
  await page.keyboard.press('Shift')
  await expect(page.locator('#secondary')).toHaveCSS('outline-style', 'solid')
  await expect(page.locator('#secondary')).toHaveCSS('outline-width', '2px')
})

test('R-47: a label wraps between words, and breaks one only when it has to', async ({
  page,
}) => {
  await load(page)
  const result = await page.evaluate(() => {
    const row = document.createElement('div')
    // A row that does not wrap, beside something wide.
    row.style.cssText = 'display:flex;width:300px;align-items:start'
    row.innerHTML = '<div style="flex:none;width:260px"></div>'
    const short = document.querySelector('#draft')!.cloneNode(true) as Element
    row.append(short)
    // A field beside a button, in a grid with less room than both need.
    const grid = document.createElement('div')
    grid.style.cssText =
      'display:grid;grid-template-columns:1fr auto;width:288px;align-items:start'
    grid.innerHTML = '<div style="width:260px"></div>'
    const inGrid = short.cloneNode(true) as Element
    grid.append(inGrid)
    const box = document.createElement('div')
    box.style.width = '120px'
    const long = short.cloneNode(true) as Element
    long.querySelector('.sf-button__label')!.textContent =
      'Nejneobhospodařovávatelnějšími'
    box.append(long)
    const letter = short.cloneNode(true) as Element
    letter.querySelector('.sf-button__label')!.textContent = 'i'
    letter.querySelector('.sf-button__busy')!.remove()
    document.querySelector('main')!.append(row, grid, box, letter)
    const size = (el: Element) => {
      const { width, height } = el.getBoundingClientRect()
      return { width, height }
    }
    return {
      short: [size(short), size(inGrid)],
      long: size(long),
      letter: size(letter),
      inside: box.scrollWidth,
    }
  })
  // "Draft" stays whole, on one line.
  for (const { width, height } of result.short) {
    expect(height).toBe(44)
    expect(width).toBeGreaterThan(60)
  }
  // Even one letter is a full touch target.
  expect(result.letter.width).toBeCloseTo(44, 1)
  // A word too long for its place breaks inside the button.
  expect(result.long.width).toBeLessThanOrEqual(120)
  expect(result.long.height).toBeGreaterThan(44)
  expect(result.inside).toBeLessThanOrEqual(120)
})

test('R-47: in forced colours, buttons have an edge and primary still stands out', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  const primary = page.locator('#primary')
  expect(await style(primary, 'background-color')).not.toBe(
    await style(page.locator('#secondary'), 'background-color'),
  )
  expect(
    contrast(
      await drawn(primary, 'color'),
      await drawn(primary, 'background-color'),
    ),
  ).toBeGreaterThanOrEqual(4.5)
  expect(await style(page.locator('#quiet'), 'border-top-color')).not.toBe(
    'rgba(0, 0, 0, 0)',
  )
})

test('gallery: the Button card becomes busy, then usable again', async ({
  page,
}) => {
  const work = await holdTimers(page, 2000)
  await page.goto('/')
  const button = page.locator('#gallery-button')
  await button.click()
  await expect(button).toHaveAccessibleName('Working…')
  await work.release()
  await expect(button).toHaveAccessibleName('Try it')
})

/** Where a badge sits on its button: how far it reaches past each edge, in pixels. */
async function corner(button: Locator) {
  const badge = button.locator('> .sf-button__badge')
  const [b, c] = await Promise.all([button.boundingBox(), badge.boundingBox()])
  return {
    top: b!.y - c!.y,
    right: c!.x + c!.width - (b!.x + b!.width),
    left: b!.x - c!.x,
    // Its middle is on the button's top edge and near its side.
    overlaps: c!.y < b!.y && c!.y + c!.height > b!.y,
  }
}

test("R-136: a count sits on an icon-only button's top end corner, ringed, and is part of its name", async ({
  page,
}) => {
  await load(page)
  for (const id of ['badge-button', 'badge-link']) {
    const button = page.locator(`#${id}`)
    const at = await corner(button)
    expect(at.top, id).toBeGreaterThan(0)
    expect(at.right, id).toBeGreaterThan(0)
    expect(at.overlaps, id).toBe(true)
    // The button keeps its size: the badge takes no room in it.
    expect(await size(button), id).toEqual(await size(page.locator('#icon')))
    const badge = button.locator('> .sf-button__badge')
    expect(
      await badge.evaluate((el) => getComputedStyle(el).boxShadow),
      id,
    ).toMatch(/2px/)
  }
  await expect(page.locator('#badge-button')).toHaveAccessibleName(
    'Notices 3 new',
  )
  await expect(page.locator('#badge-button')).toHaveAccessibleDescription('')
  await expect(page.locator('#badge-link')).toHaveAccessibleName(
    'Cart 12 in the cart',
  )
  await expect(page.locator('#badge-link')).toHaveAccessibleDescription('')
})

test('R-136: in a right-to-left page the count is on the other corner', async ({
  page,
}) => {
  await load(page)
  const at = await corner(page.locator('#badge-rtl'))
  expect(at.top).toBeGreaterThan(0)
  expect(at.left).toBeGreaterThan(0)
  expect(at.right).toBeLessThan(0)
})

test('R-136: a press on the count presses the button', async ({ page }) => {
  await load(page)
  const button = page.locator('#react-badge')
  await expect(button).toHaveAccessibleName('Notices 2 new')
  // Mouse coordinates are the viewport's, so the button must be in it.
  await button.scrollIntoViewIfNeeded()
  // On the part of the count that lies over the button.
  const badge = await button.locator('> .sf-button__badge').boundingBox()
  const box = await button.boundingBox()
  await page.mouse.click(
    badge!.x + badge!.width / 2,
    Math.max(badge!.y + badge!.height / 2, box!.y + 2),
  )
  await expect(button).toHaveAccessibleName('Notices 1 new')
})

test('R-136: React draws no badge without a count (also `unread && …` at 0), and keeps its own name and description', async ({
  page,
}) => {
  await load(page)
  const button = page.locator('#react-badge')
  await button.click()
  await button.click()
  await expect(button.locator('.sf-button__badge')).toHaveCount(0)
  await expect(button).not.toHaveAttribute('aria-labelledby')
  // No stray zero: the button shows only its icon.
  await expect(button).not.toContainText('0')
  await expect(button).toHaveAccessibleName('Notices')
  await expect(page.locator('#react-badge-link')).toHaveAccessibleName(
    'Cart 12 in the cart',
  )
  await expect(page.locator('#react-badge-link')).toHaveAccessibleDescription(
    'Press the bell to read a notice.',
  )
})

const BADGED = ['badge-button', 'badge-link', 'react-badge', 'react-badge-link']

/** axe's label-in-name rule (WCAG 2.5.3) on the badged buttons: the ids of those it fails. */
async function labelInName(page: Page) {
  if (!(await page.evaluate(() => 'axe' in window))) {
    await page.addScriptTag({
      path: createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
    })
  }
  return page.evaluate(async (ids) => {
    const { axe } = window as unknown as {
      axe: {
        run: (
          context: unknown,
          options: unknown,
        ) => Promise<{ violations: { nodes: { target: string[] }[] }[] }>
      }
    }
    const result = await axe.run(
      { include: ids.map((id) => [`#${id}`]) },
      { runOnly: { type: 'rule', values: ['label-content-name-mismatch'] } },
    )
    return result.violations.flatMap((v) => v.nodes.map((n) => n.target[0]))
  }, BADGED)
}

test("R-157: a badge passes axe's label-in-name check, as part of the name", async ({
  page,
}) => {
  await load(page)
  // No name checks of Playwright's here (the R-136 tests have them): in Firefox, the page crashes
  // when they and axe run on the same page.
  expect(await labelInName(page)).toEqual([])
  // The check finds the problem it guards against: named by `aria-label` alone, the same buttons
  // fail it.
  await page.evaluate((ids) => {
    for (const id of ids) {
      document.getElementById(id)!.removeAttribute('aria-labelledby')
    }
  }, BADGED)
  expect(await labelInName(page)).toEqual(BADGED.map((id) => `#${id}`))
})

test("R-157: the browser's own tree names the button with its count, once", async ({
  page,
  browserName,
}) => {
  // Playwright computes names itself; Chromium's own tree is reachable through CDP.
  test.skip(browserName !== 'chromium', 'reads the tree through CDP')
  await load(page)
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  for (const [id, name] of [
    ['badge-button', 'Notices 3 new'],
    ['badge-link', 'Cart 12 in the cart'],
  ]) {
    const { result } = await cdp.send('Runtime.evaluate', {
      expression: `document.getElementById('${id}')`,
    })
    const { node } = await cdp.send('DOM.describeNode', {
      objectId: result.objectId!,
    })
    const button = nodes.find((n) => n.backendDOMNodeId === node.backendNodeId)
    expect(button?.name?.value, id).toBe(name)
    expect(button?.description?.value ?? '', id).toBe('')
  }
})

/** `colour` resolved inside `where` (so its custom properties count), drawn on the page: [r, g, b]. */
const painted = (where: Locator, colour: string) =>
  where.evaluate((el, value) => {
    const probe = document.createElement('i')
    probe.style.backgroundColor = value
    el.append(probe)
    const resolved = getComputedStyle(probe).backgroundColor
    probe.remove()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d')!
    context.fillStyle = getComputedStyle(
      document.documentElement,
    ).backgroundColor
    context.fillRect(0, 0, 1, 1)
    context.fillStyle = resolved
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
  }, colour)

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-159: a project's own hover and pressed colours, and a press that shrinks (${colorScheme})`, async ({
    page,
  }, info) => {
    test.skip(info.project.name.startsWith('mobile-'), 'hover needs a mouse')
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await load(page)
    // A press here is a click: keep the row's link from leaving the page.
    await page.evaluate(() =>
      document.addEventListener('click', (event) => event.preventDefault(), {
        capture: true,
      }),
    )
    const grey = 'light-dark(#e5e7eb, #374151)'
    const edge = 'light-dark(#4b5563, #d1d5db)'
    const dark = 'light-dark(#374151, #d1d5db)'
    const pale = 'light-dark(#fee2e2, #450a0a)'
    const paler = 'light-dark(#fecaca, #2a0505)'
    const mix = (share: number) =>
      `color-mix(in srgb, var(--_bg), var(--_color) ${share}%)`
    for (const [id, pointAt, hovered, hoveredEdge, pressed, scale] of [
      ['states-secondary', 'states-secondary', grey, edge, grey, '0.97'],
      ['react-states', 'react-states', grey, edge, grey, '0.97'],
      ['states-primary', 'states-primary', dark, dark, dark, '0.97'],
      [
        'react-states-primary',
        'react-states-primary',
        dark,
        dark,
        dark,
        '0.97',
      ],
      // Quiet and danger take their own tokens (R-166).
      ['states-quiet', 'states-quiet', grey, edge, grey, '0.97'],
      [
        'states-danger',
        'states-danger',
        pale,
        'var(--sf-color-danger)',
        paler,
        '0.97',
      ],
      // Without them, their steps; a quiet edge is clear, so it shows the ground under it.
      ['quiet', 'quiet', mix(8), mix(8), mix(14), '1'],
      ['danger', 'danger', mix(8), 'var(--_border)', mix(14), '1'],
      // Only the look: the row is the control, and the look is not scaled, also pressed on itself.
      ['states-look', 'states-row', grey, edge, grey, 'none'],
      ['states-look', 'states-look', grey, edge, grey, 'none'],
      // Without the tokens, as before.
      ['secondary', 'secondary', mix(8), 'var(--_border)', mix(14), '1'],
      ['primary', 'primary', mix(8), 'var(--_border)', mix(14), '1'],
    ] as const) {
      const button = page.locator(`#${id}`)
      await page.locator(`#${pointAt}`).hover()
      expect(await drawn(button, 'background-color'), `${id}: hovered`).toEqual(
        await painted(button, hovered),
      )
      expect(await drawn(button, 'border-top-color'), `${id}: edge`).toEqual(
        await painted(button, hoveredEdge),
      )
      await page.mouse.down()
      expect(await drawn(button, 'background-color'), `${id}: pressed`).toEqual(
        await painted(button, pressed),
      )
      await expect(button, `${id}: scale`).toHaveCSS('scale', scale)
      // The words still read on the state's ground.
      expect(
        contrast(
          await drawn(button, 'color'),
          await drawn(button, 'background-color'),
        ),
        `${id}: words, pressed`,
      ).toBeGreaterThanOrEqual(4.5)
      // Let go in place (WebKit keeps a press let go elsewhere active).
      await page.mouse.up()
      await page.mouse.move(0, 0)
    }
  })
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-187: a project's own words on hover and while pressed (${colorScheme})`, async ({
    page,
  }, info) => {
    test.skip(info.project.name.startsWith('mobile-'), 'hover needs a mouse')
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await load(page)
    await page.evaluate(() =>
      document.addEventListener('click', (event) => event.preventDefault(), {
        capture: true,
      }),
    )
    const white = '#ffffff'
    const inverse = 'light-dark(#ffffff, #1c1917)'
    // Pressed words: their own, or the hovered ones when only those are set.
    for (const [id, pointAt, hovered, pressed] of [
      ['words-primary', 'words-primary', white, white],
      ['words-secondary', 'words-secondary', inverse, inverse],
      ['words-quiet', 'words-quiet', white, white],
      ['words-danger', 'words-danger', white, white],
      // Only the look: it follows the row, wherever the pointer is on it.
      ['words-look', 'words-row', inverse, inverse],
    ] as const) {
      const button = page.locator(`#${id}`)
      const resting = await drawn(button, 'color')
      await page.locator(`#${pointAt}`).hover()
      const words = await drawn(button, 'color')
      expect(words, `${id}: hovered`).toEqual(await painted(button, hovered))
      expect(words, `${id}: not the resting words`).not.toEqual(resting)
      expect(
        contrast(words, await drawn(button, 'background-color')),
        `${id}: hovered words`,
      ).toBeGreaterThanOrEqual(4.5)
      await page.mouse.down()
      expect(await drawn(button, 'color'), `${id}: pressed`).toEqual(
        await painted(button, pressed),
      )
      expect(
        contrast(
          await drawn(button, 'color'),
          await drawn(button, 'background-color'),
        ),
        `${id}: pressed words`,
      ).toBeGreaterThanOrEqual(4.5)
      await page.mouse.up()
      await page.mouse.move(0, 0)
      // Back at rest, the resting words.
      await expect
        .poll(() => drawn(button, 'color'), { message: `${id}: at rest` })
        .toEqual(resting)
    }
    // Unset, the words stay as they are on hover and while pressed.
    for (const id of ['primary', 'secondary', 'quiet', 'danger']) {
      const button = page.locator(`#${id}`)
      const resting = await drawn(button, 'color')
      await button.hover()
      expect(await drawn(button, 'color'), `${id}: hovered`).toEqual(resting)
      await page.mouse.down()
      expect(await drawn(button, 'color'), `${id}: pressed`).toEqual(resting)
      await page.mouse.up()
      await page.mouse.move(0, 0)
    }
  })
}

test("R-187: in forced colours, a hovered or pressed button's words are the system's", async ({
  page,
}, info) => {
  test.skip(info.project.name.startsWith('mobile-'), 'hover needs a mouse')
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  for (const [id, system] of [
    ['words-primary', 'ButtonFace'],
    ['words-secondary', 'ButtonText'],
    ['words-quiet', 'ButtonText'],
    ['words-danger', 'ButtonText'],
  ] as const) {
    const button = page.locator(`#${id}`)
    await button.hover()
    await page.mouse.down()
    expect(await drawn(button, 'color'), id).toEqual(
      await painted(button, system),
    )
    await page.mouse.up()
    await page.mouse.move(0, 0)
  }
})

test("R-166: a danger button's own edge at rest, and the danger colour without it", async ({
  page,
}) => {
  await load(page)
  const own = page.locator('#states-danger')
  expect(await drawn(own, 'border-top-color')).toEqual(
    await painted(own, 'var(--sf-field-border-color)'),
  )
  expect(await drawn(own, 'color')).toEqual(
    await painted(own, 'var(--sf-color-danger)'),
  )
  const plain = page.locator('#danger')
  expect(await drawn(plain, 'border-top-color')).toEqual(
    await painted(plain, 'var(--sf-color-danger)'),
  )
})

test('R-164: a button or link for the current item is filled like a chosen chip, whatever its variant', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  for (const id of ['current-a', 'current-link', 'react-current-nosferatu']) {
    const item = page.locator(`#${id}`)
    const background = await drawn(item, 'background-color')
    expect(background, id).toEqual(
      await painted(item, 'var(--sf-chip-checked-bg)'),
    )
    expect(await drawn(item, 'color'), id).toEqual(
      await painted(item, 'var(--sf-chip-checked-color)'),
    )
    expect(
      contrast(await drawn(item, 'color'), background),
      id,
    ).toBeGreaterThanOrEqual(4.5)
  }
  // Not current: none, or `false`.
  const ground = await drawn(page.locator('#current-b'), 'page')
  for (const id of ['current-b', 'current-c', 'current-other-link'])
    expect(
      await drawn(page.locator(`#${id}`), 'background-color'),
      id,
    ).not.toEqual(
      await painted(page.locator(`#${id}`), 'var(--sf-chip-checked-bg)'),
    )
  expect(await drawn(page.locator('#current-b'), 'background-color')).toEqual(
    ground,
  )
  // A project's own colours, by the tokens.
  const own = page.locator('#current-own')
  expect(await drawn(own, 'background-color')).toEqual(
    await painted(own, 'light-dark(#dbeafe, #1e3a8a)'),
  )
  expect(await drawn(own, 'color')).toEqual(
    await painted(own, 'light-dark(#1e3a8a, #dbeafe)'),
  )
  // The edge follows a fill set on a part of the page, not the root's.
  expect(await drawn(own, 'border-top-color')).toEqual(
    await drawn(own, 'background-color'),
  )
  for (const id of ['current-a', 'current-link'])
    expect(await drawn(page.locator(`#${id}`), 'border-top-color'), id).toEqual(
      await drawn(page.locator(`#${id}`), 'background-color'),
    )
})

test('R-164: hover and pressed step from the fill, and the current item follows a press', async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const current = page.locator('#current-a')
  if (!info.project.name.startsWith('mobile-')) {
    const rest = await drawn(current, 'background-color')
    await current.hover()
    const hovered = await drawn(current, 'background-color')
    expect(hovered).not.toEqual(rest)
    // Still the fill's family: a step, not the quiet button's own hover.
    expect(contrast(hovered, rest)).toBeLessThan(1.5)
    await page.mouse.down()
    expect(await drawn(current, 'background-color')).not.toEqual(hovered)
    await page.mouse.up()
    await page.mouse.move(0, 0)
  }
  for (const [from, to] of [
    ['current-a', 'current-b'],
    ['react-current-nosferatu', 'react-current-metropolis'],
  ]) {
    await page.locator(`#${to}`).click()
    await expect(page.locator(`#${to}`)).toHaveAttribute('aria-current', 'true')
    await expect(page.locator(`#${from}`)).not.toHaveAttribute('aria-current')
    await page.mouse.move(0, 0)
    expect(await drawn(page.locator(`#${to}`), 'background-color'), to).toEqual(
      await painted(page.locator(`#${to}`), 'var(--sf-chip-checked-bg)'),
    )
  }
})

test('R-164: in forced colours, the current item is in the highlight colours', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  for (const id of ['current-a', 'current-link']) {
    const item = page.locator(`#${id}`)
    expect(await drawn(item, 'background-color'), id).toEqual(
      await painted(item, 'Highlight'),
    )
    expect(await drawn(item, 'color'), id).toEqual(
      await painted(item, 'HighlightText'),
    )
  }
  expect(
    await drawn(page.locator('#current-b'), 'background-color'),
  ).not.toEqual(await painted(page.locator('#current-b'), 'Highlight'))
  // A disabled current item stays disabled: not drawn in the highlight. (Its GrayText is not
  // compared: WebKit draws it with its own alpha.)
  const disabled = page.locator('#current-disabled')
  expect(await drawn(disabled, 'background-color')).not.toEqual(
    await painted(disabled, 'Highlight'),
  )
  expect(await drawn(disabled, 'color')).not.toEqual(
    await painted(disabled, 'HighlightText'),
  )
})

test('R-165: a text button is underlined words in the colour of the text around it, and keeps its lines', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const inline = page.locator('#text-inline')
  const label = (id: string) => page.locator(`#${id} > .sf-button__label`)
  for (const id of ['text-inline', 'text-lone', 'text-link', 'react-text']) {
    const item = page.locator(`#${id}`)
    expect(await style(label(id), 'text-decoration-line'), id).toBe('underline')
    expect(await style(item, 'border-top-width'), id).toBe('0px')
    expect(await drawn(item, 'background-color'), id).toEqual(
      await drawn(item, 'page'),
    )
  }
  // The text's own colour, and its line height: the sentence is as tall as with plain words.
  expect(await style(inline, 'color')).toBe(
    await style(page.locator('#text-sentence'), 'color'),
  )
  expect(await style(inline, 'line-height')).toBe(
    await style(page.locator('#text-sentence'), 'line-height'),
  )
  const height = async (id: string) =>
    (await page.locator(`#${id}`).boundingBox())!.height
  expect(await height('text-sentence')).toBeCloseTo(
    await height('text-sentence-plain'),
    0,
  )
  // Its touch target reaches a touch target's height around the words' middle.
  await inline.scrollIntoViewIfNeeded()
  const box = (await inline.boundingBox())!
  for (const dy of [-20, 20]) {
    const hit = await page.evaluate(
      ([x, y]) =>
        document.elementFromPoint(x, y)?.closest('.sf-button')?.id ?? null,
      [box.x + box.width / 2, box.y + box.height / 2 + dy],
    )
    expect(hit, `${dy}px from the middle`).toBe('text-inline')
  }
  // Two on consecutive lines: a press on either's words is its own, though the lower one's box
  // reaches over the upper one's words.
  for (const [id, dy] of [
    ['text-stack-a', 8],
    ['text-stack-b', -8],
  ] as const) {
    const item = page.locator(`#${id}`)
    await item.scrollIntoViewIfNeeded()
    const at = (await item.boundingBox())!
    const hit = await page.evaluate(
      ([x, y]) =>
        document.elementFromPoint(x, y)?.closest('.sf-button')?.id ?? null,
      [at.x + at.width / 2, at.y + at.height / 2 + dy],
    )
    expect(hit, id).toBe(id)
  }
  // A project's own colour.
  const own = page.locator('#text-own')
  expect(await drawn(own, 'color')).toEqual(
    await painted(own, 'light-dark(#1d4ed8, #93c5fd)'),
  )
  // Never filled as the current item (R-164).
  const lone = page.locator('#text-lone')
  await lone.evaluate((el) => el.setAttribute('aria-current', 'true'))
  expect(await drawn(lone, 'background-color')).toEqual(
    await drawn(lone, 'page'),
  )
  // Disabled: greyed, with a dashed underline.
  expect(await style(label('text-disabled'), 'text-decoration-style')).toBe(
    'dashed',
  )
  expect(await style(page.locator('#text-disabled'), 'opacity')).toBe('0.6')
})

test('R-165: hover thickens the underline, a press dims the words, a key shows the ring', async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  // A key, before any press: the kit's focus ring.
  await page.keyboard.press('Shift')
  await page.locator('#text-inline').focus()
  expect(await style(page.locator('#text-inline'), 'outline-style')).toBe(
    'solid',
  )
  const own = page.locator('#text-own')
  const ownLabel = own.locator(':scope > .sf-button__label')
  if (!info.project.name.startsWith('mobile-')) {
    const rest = await style(ownLabel, 'text-decoration-thickness')
    await own.hover()
    expect(await style(ownLabel, 'text-decoration-thickness')).not.toBe(rest)
    const hovered = await drawn(own, 'color')
    expect(hovered).toEqual(await painted(own, 'light-dark(#1e3a8a, #dbeafe)'))
    await page.mouse.down()
    expect(await drawn(own, 'color')).not.toEqual(hovered)
    await page.mouse.up()
    await page.mouse.move(0, 0)
  }
})

test('R-165: a busy text button keeps its size, and its busy label is its name', async ({
  page,
}) => {
  const work = await holdTimers(page, 600)
  await load(page)
  const button = page.locator('#react-text')
  const before = (await button.boundingBox())!
  await button.click()
  await expect(button).toHaveAttribute('aria-busy', 'true')
  await expect(button).toHaveAccessibleName('Signing out…')
  const during = (await button.boundingBox())!
  expect(during.width).toBeCloseTo(before.width, 0)
  expect(during.height).toBeCloseTo(before.height, 0)
  await work.release()
  await expect(button).not.toHaveAttribute('aria-busy')
})

test('R-165: in forced colours, a text button is underlined words with no edge', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  test.skip(
    !(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)),
    'this engine has no forced colours',
  )
  const inline = page.locator('#text-inline')
  expect(
    await style(
      inline.locator(':scope > .sf-button__label'),
      'text-decoration-line',
    ),
  ).toBe('underline')
  expect(await style(inline, 'border-top-width')).toBe('0px')
  expect(await drawn(inline, 'color')).not.toEqual(
    await drawn(inline, 'background-color'),
  )
})

test("R-172: a text button's underline is the words' colour unless a project sets its own, such as one shown only on hover", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const underline = (locator: Locator) =>
    locator.evaluate((el) => {
      const s = getComputedStyle(el)
      return {
        color: s.textDecorationColor,
        thickness: s.textDecorationThickness,
        words: s.color,
      }
    })
  // Unset: the words' colour at the font's thickness, as before.
  const lone = await underline(page.locator('#text-lone > .sf-button__label'))
  expect(lone.color).toBe(lone.words)
  expect(lone.thickness).toBe('from-font')

  const label = page.locator('#text-hover-only > .sf-button__label')
  const link = page.locator('#hover-link')
  const rest = await underline(label)
  expect(rest.color).toBe('rgba(0, 0, 0, 0)')
  expect(rest.color).toBe((await underline(link)).color)
  // Still underlined words for the browser, only drawn clear.
  expect(
    await label.evaluate((el) => getComputedStyle(el).textDecorationLine),
  ).toBe('underline')
  // A disabled one keeps its dashed line in its words' colour, as it can never be hovered.
  const disabled = page.locator('#text-hover-only-disabled > .sf-button__label')
  const unavailable = await underline(disabled)
  expect(unavailable.color).toBe(unavailable.words)
  expect(
    await disabled.evaluate((el) => getComputedStyle(el).textDecorationStyle),
  ).toBe('dashed')
  if (info.project.name.startsWith('mobile-')) return
  await page.locator('#text-hover-only').hover()
  const hovered = await underline(label)
  expect(hovered.color).toBe(hovered.words)
  expect(hovered.thickness).toBe('1px')
  await link.hover()
  const linkHovered = await underline(link)
  expect(hovered.color).toBe(linkHovered.color)
  expect(hovered.thickness).toBe(linkHovered.thickness)
})

test("R-197: a button's icon is centred on its words, and an icon alone stays put", async ({
  page,
}) => {
  await page.goto('/button/')
  // Its words in an element, so they can be measured.
  const look = page.locator('#look-cart-button')
  await look.evaluate((element) => {
    const label = element.querySelector('.sf-button__label')!
    const words = document.createElement('span')
    words.className = 'words'
    label.replaceChildren(words, ' ', label.querySelector('svg')!)
  })
  await look.scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  // Under a pixel: each browser rounds the baseline to a whole one.
  expect(Math.abs(await wordsOffIcon(look, '.words', 'svg'))).toBeLessThan(0.8)

  const alone = page.locator('#badge-button > .sf-button__label > svg')
  expect(await alone.evaluate((svg) => getComputedStyle(svg).position)).toBe(
    'static',
  )
  // A project whose own flex box centres it turns the shift off.
  await look.evaluate((element) =>
    element.style.setProperty('--sf-button-icon-shift', '0px'),
  )
  expect(
    await look.locator('svg').evaluate((svg) => getComputedStyle(svg).top),
  ).toBe('0px')
})
