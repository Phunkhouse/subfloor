import { expect, test, type Locator, type Page } from '@playwright/test'

// R-215: a phone lays its keyboard over the page, so a dialog makes room for it. Test browsers have
// no keyboard: the visible part of the page is made smaller by hand, as iOS and Android do.

const KEYBOARD = 300

test.use({ viewport: { width: 390, height: 780 } })

/** `pan`: how far the phone has moved the visible part down the page, as Safari does on a focus. */
async function setKeyboard(page: Page, covered: number, pan = 0, scale = 1) {
  await page.evaluate(
    ([covered, pan, scale]) => {
      const view = window.visualViewport!
      const set = (name: string, get: () => number) =>
        Object.defineProperty(view, name, { configurable: true, get })
      set('height', () => window.innerHeight - covered!)
      set('offsetTop', () => pan!)
      set('scale', () => scale!)
      view.dispatchEvent(new Event('resize'))
    },
    [covered, pan, scale],
  )
  await still(page)
}

/** Until the dialog has moved: it goes with the keyboard, in a transition. */
const still = (page: Page) =>
  page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame)
    await frame()
    await frame()
    const moving = [...document.querySelectorAll('dialog[open]')].flatMap((d) =>
      d.getAnimations(),
    )
    await Promise.allSettled(moving.map((animation) => animation.finished))
    await frame()
  })

async function open(page: Page, id: string) {
  await page.goto('/test/keyboard-room/')
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
  await page.locator(`#open-${id}`).click()
  const dialog = page.locator(`#${id}`)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(dialog).toHaveAttribute('data-placement', id.split('-')[1]!)
  await dialog.evaluate((element) =>
    Promise.all(element.getAnimations().map((a) => a.finished)),
  )
  return dialog
}

const box = async (part: Locator) => {
  const { x, y, width, height } = (await part.boundingBox())!
  return { x, top: y, bottom: y + height, width, height }
}
/** Drawn, and with nothing over it at its top and bottom edge. */
const uncovered = (field: Locator) =>
  field.evaluate((e) => {
    const { x, y, width, height } = e.getBoundingClientRect()
    return [y + 2, y + height - 2].every((at) =>
      e.contains(document.elementFromPoint(x + width / 2, at)),
    )
  })
const focus = (field: Locator) =>
  // Focus alone, as a finger on it: Playwright's own click would scroll to it.
  field.evaluate((e: HTMLElement) => e.focus({ preventScroll: true }))

for (const id of [
  'html-bottom',
  'html-center',
  'html-end',
  'react-bottom',
  'react-center',
])
  test(`R-215: ${id}: the keyboard covers no field, and the rest can be scrolled to`, async ({
    page,
  }) => {
    const dialog = await open(page, id)
    const before = await dialog.boundingBox()
    const fields = dialog.locator('input:not([type="hidden"]), textarea')
    const save = dialog.getByRole('button', { name: 'Save' })
    const visible = 780 - KEYBOARD
    const count = await fields.count()
    expect(count).toBeGreaterThan(7)
    for (const i of [0, count - 3, count - 1]) {
      const field = fields.nth(i)
      await focus(field)
      await setKeyboard(page, KEYBOARD)
      await expect(async () => {
        expect((await box(field)).bottom).toBeLessThanOrEqual(visible)
        expect(await uncovered(field)).toBe(true)
      }).toPass({ timeout: 3000 })
      // The buttons stay in reach, and the top of the dialog on the screen.
      expect((await box(save)).bottom).toBeLessThanOrEqual(visible)
      expect((await box(dialog)).top).toBeGreaterThanOrEqual(0)
      // Another field, with the keyboard open: it comes into view with its label.
      const other = fields.nth(count - 1 - i)
      await focus(other)
      await expect.poll(() => uncovered(other)).toBe(true)
      expect((await box(other)).bottom).toBeLessThanOrEqual(visible)
      await setKeyboard(page, 0)
      await expect.poll(() => dialog.boundingBox()).toEqual(before)
    }
  })

test('R-215: a page the phone has moved: the dialog stays in the visible part', async ({
  page,
}) => {
  for (const id of ['html-bottom', 'html-center', 'html-end']) {
    const dialog = await open(page, id)
    const field = dialog.locator('input').last()
    await focus(field)
    await setKeyboard(page, KEYBOARD, 120)
    const title = dialog.locator('.sf-dialog__title')
    await expect
      .poll(async () => (await box(title)).top)
      .toBeGreaterThanOrEqual(120)
    const save = await box(dialog.getByRole('button', { name: 'Save' }))
    expect(save.bottom).toBeLessThanOrEqual(780 - KEYBOARD + 120)
    await expect.poll(() => uncovered(field)).toBe(true)
  }
})

test('R-215: a sheet’s colour goes on behind the keyboard', async ({
  page,
}) => {
  const dialog = await open(page, 'html-bottom')
  await focus(dialog.locator('input').last())
  await setKeyboard(page, KEYBOARD)
  const save = dialog.getByRole('button', { name: 'Save' })
  await expect
    .poll(async () => (await box(save)).bottom)
    .toBeLessThanOrEqual(780 - KEYBOARD)
  expect((await box(dialog)).bottom).toBe(780)
})

test('R-215: zooming in, or a scrollbar’s width, is not a keyboard', async ({
  page,
}) => {
  const dialog = await open(page, 'html-bottom')
  const before = await dialog.boundingBox()
  await focus(dialog.locator('input').first())
  await setKeyboard(page, 390, 50, 2)
  await page.waitForTimeout(100)
  expect(await dialog.boundingBox()).toEqual(before)
  await setKeyboard(page, 15)
  await page.waitForTimeout(100)
  expect(await dialog.boundingBox()).toEqual(before)
})

test('R-215: a change of the page’s height alone is noticed', async ({
  page,
}) => {
  const dialog = await open(page, 'html-bottom')
  const save = dialog.getByRole('button', { name: 'Save' })
  await focus(dialog.locator('input').first())
  await setKeyboard(page, KEYBOARD)
  await expect
    .poll(async () => (await box(save)).bottom)
    .toBeLessThanOrEqual(780 - KEYBOARD)
  const first = (await box(save)).bottom
  // Safari's toolbar shrinks: the page grows by 40, the visible part stays.
  await page.evaluate((covered) => {
    const height = window.innerHeight
    Object.defineProperty(window.visualViewport, 'height', {
      configurable: true,
      get: () => height - covered,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      get: () => height + 40,
    })
    window.dispatchEvent(new Event('resize'))
  }, KEYBOARD)
  await expect
    .poll(async () => Math.round((await box(save)).bottom))
    .toBe(Math.round(first - 40))
})

test('R-215: closed, it leaves nothing behind and opens at its own size', async ({
  page,
}) => {
  const dialog = await open(page, 'html-bottom')
  const before = await dialog.boundingBox()
  await focus(dialog.locator('input').last())
  await setKeyboard(page, KEYBOARD)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveJSProperty('open', false)
  await setKeyboard(page, 0)
  expect(await dialog.getAttribute('style')).toBeFalsy()
  await page.locator('#open-html-bottom').click()
  await expect.poll(() => dialog.boundingBox()).toEqual(before)
})

test('R-215: a height Safari puts right without an event is noticed', async ({
  page,
}) => {
  const dialog = await open(page, 'html-center')
  const field = dialog.locator('input').last()
  await focus(field)
  // iOS 27: with the keyboard's first `resize`, `innerHeight` is the visible height too, as if
  // nothing were covered. It is right again some time later, and no event says so.
  await page.evaluate((covered) => {
    const height = window.innerHeight
    let reported = height - covered
    Object.defineProperty(window.visualViewport, 'height', {
      configurable: true,
      get: () => height - covered,
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      get: () => reported,
    })
    setTimeout(() => {
      window.visualViewport!.dispatchEvent(new Event('resize'))
      setTimeout(() => (reported = height), 900)
    }, 800)
  }, KEYBOARD)
  await expect
    .poll(async () => (await box(field)).bottom)
    .toBeLessThanOrEqual(780 - KEYBOARD)
  await expect.poll(() => uncovered(field)).toBe(true)
})

/** iOS Safari, for the parts that are only for it. */
const asIOS = (page: Page) =>
  page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS) as (...a: string[]) => boolean
    CSS.supports = (...query: string[]) =>
      query[0] === '-webkit-touch-callout' || supports(...query)
  })
/** A finger on the field: the touch, then the focus. No keyboard is reported yet. */
const tap = (field: Locator) =>
  field.evaluate((e: HTMLElement) => {
    e.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }),
    )
    e.focus({ preventScroll: true })
  })
const bottom = async (part: Locator) => Math.round((await box(part)).bottom)

test('R-215: a tap makes room before the keyboard is reported, and leaving gives it back', async ({
  page,
}) => {
  const dialog = await open(page, 'html-bottom')
  const before = await dialog.boundingBox()
  const save = dialog.getByRole('button', { name: 'Save' })
  const field = dialog.locator('input').last()
  const visible = 780 - KEYBOARD
  // The first time, its height is not known yet.
  await tap(field)
  await page.waitForTimeout(400)
  expect(await dialog.boundingBox()).toEqual(before)
  await setKeyboard(page, KEYBOARD)
  await expect.poll(() => bottom(save)).toBeLessThanOrEqual(visible)
  // Left, while the browser still reports the keyboard, as Safari does for a second and more.
  await field.evaluate((e: HTMLElement) => e.blur())
  await expect
    .poll(() => dialog.boundingBox(), { timeout: 2000 })
    .toEqual(before)
  await page.waitForTimeout(1300)
  expect(await dialog.boundingBox()).toEqual(before)
  await setKeyboard(page, 0)
  // The second time it is known.
  await tap(field)
  await expect
    .poll(() => bottom(save), { timeout: 2000 })
    .toBeLessThanOrEqual(visible)
  await expect.poll(() => uncovered(field)).toBe(true)
})

test('R-215: room for a keyboard that does not come is given back, once', async ({
  page,
}) => {
  await asIOS(page)
  const dialog = await open(page, 'html-bottom')
  const before = await dialog.boundingBox()
  const save = dialog.getByRole('button', { name: 'Save' })
  const field = dialog.locator('input').last()
  // An iPhone's first keyboard is guessed; here a real keyboard is connected.
  await tap(field)
  // Not by its place alone: until the next frame it is moved for Safari, which is no room yet.
  await expect(dialog).toHaveAttribute('data-keyboard', 'open')
  await still(page)
  expect(await bottom(save)).toBeLessThan(500)
  await expect(dialog).not.toHaveAttribute('data-keyboard', { timeout: 5000 })
  expect(await dialog.boundingBox()).toEqual(before)
  await field.evaluate((e: HTMLElement) => e.blur())
  await tap(field)
  await page.waitForTimeout(400)
  expect(await dialog.boundingBox()).toEqual(before)
})

test('R-215: a field that opens no keyboard gets no room', async ({ page }) => {
  await asIOS(page)
  const dialog = await open(page, 'html-bottom')
  const before = await dialog.boundingBox()
  const field = dialog.locator('input').last()
  for (const [name, value] of [
    ['readonly', ''],
    ['inputmode', 'none'],
  ]) {
    await field.evaluate((e, [n, v]) => e.setAttribute(n!, v!), [name, value])
    await tap(field)
    await page.waitForTimeout(400)
    expect(await dialog.boundingBox()).toEqual(before)
    await field.evaluate((e: HTMLElement, n) => {
      e.removeAttribute(n!)
      e.blur()
    }, name)
  }
})

test('R-215: on iOS the field is near the top as Safari looks, and the tap still reaches it', async ({
  page,
}) => {
  await asIOS(page)
  await page.addInitScript(() => {
    // Holds the frame in which the dialog goes back, so that the test can look.
    const next = window.requestAnimationFrame.bind(window)
    const held: FrameRequestCallback[] = []
    const w = window as unknown as { hold: boolean; release: () => void }
    window.requestAnimationFrame = (then) =>
      w.hold ? -held.push(then) : next(then)
    w.release = () => {
      w.hold = false
      held.splice(0).forEach((then) => next(then))
    }
  })
  const dialog = await open(page, 'html-bottom')
  const field = dialog.locator('input:visible').nth(5)
  const { x, top, height } = await box(field)
  await field.evaluate((e) => {
    const w = window as unknown as { hold: boolean; got: string[] }
    w.hold = true
    w.got = []
    for (const type of ['mousedown', 'mouseup', 'click'])
      document.addEventListener(type, (event) =>
        w.got.push(`${type} ${event.target === e}`),
      )
    e.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }),
    )
  })
  await page.mouse.click(x + 40, top + height / 2)
  await expect(field).toBeFocused()
  const lifted = await box(field)
  expect(lifted.top + lifted.height / 2).toBeLessThan(100)
  expect(await page.evaluate('got')).toEqual([
    'mousedown true',
    'mouseup true',
    'click true',
  ])
  await page.evaluate('release()')
  await expect.poll(() => dialog.evaluate((e) => e.style.translate)).toBe('')
  expect(await dialog.evaluate((e) => e.style.transition)).toBe('')
  await expect(dialog).toHaveAttribute('data-keyboard', 'open')
  await expect(dialog).toHaveJSProperty('open', true)
})

test('R-215: reduced motion: the room comes without moving', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const dialog = await open(page, 'html-bottom')
  await focus(dialog.locator('input').last())
  await setKeyboard(page, KEYBOARD)
  await expect(dialog).toHaveAttribute('data-keyboard', 'open')
  await expect(dialog).toHaveCSS('transition-property', 'none')
})
