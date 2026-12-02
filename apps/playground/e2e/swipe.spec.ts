import { expect, test, type Locator, type Page } from '@playwright/test'

// R-49 to R-52: swipe a sheet down to close it. `hasTouch` makes `(pointer: coarse)` match in all
// five projects. Chromium gets real touches, through its debugging protocol, so the browser itself
// decides between scrolling, a tap and a swipe. The others get pointer events sent by script.

test.use({ hasTouch: true })

type Point = { x: number; y: number }
interface Finger {
  move(to: Point, steps?: number): Promise<void>
  up(): Promise<void>
  cancel(): Promise<void>
}

const isChromium = (page: Page) =>
  page.context().browser()!.browserType().name() === 'chromium'

/** Puts a finger down at a point. */
async function touch(
  page: Page,
  at: Point,
  pointerType = 'touch',
): Promise<Finger> {
  let last = at
  const path = (to: Point, steps: number) =>
    Array.from({ length: steps }, (_, i) => ({
      x: last.x + ((to.x - last.x) * (i + 1)) / steps,
      y: last.y + ((to.y - last.y) * (i + 1)) / steps,
    }))

  if (isChromium(page) && pointerType === 'touch') {
    const cdp = await page.context().newCDPSession(page)
    const send = (type: string, points: Point[]) =>
      cdp.send('Input.dispatchTouchEvent', {
        type: type as 'touchStart',
        touchPoints: points,
      })
    await send('touchStart', [at])
    return {
      async move(to, steps = 5) {
        for (const point of path(to, steps)) await send('touchMove', [point])
        last = to
      },
      up: () => send('touchEnd', []).then(() => undefined),
      cancel: () => send('touchCancel', []).then(() => undefined),
    }
  }

  const send = (type: string, point: Point) =>
    page.evaluate(
      ({ type, point, pointerType }) => {
        const w = window as unknown as { touched?: Element | null }
        if (type === 'pointerdown')
          w.touched = document.elementFromPoint(point.x, point.y)
        // As with a real touch, all its events go to the element it started on, or, once that has
        // left the page, to the one under the finger.
        const target = w.touched?.isConnected
          ? w.touched
          : document.elementFromPoint(point.x, point.y)
        target?.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 7,
            pointerType,
            isPrimary: true,
            bubbles: true,
            cancelable: true,
            clientX: point.x,
            clientY: point.y,
          }),
        )
      },
      { type, point, pointerType },
    )
  await send('pointerdown', at)
  return {
    async move(to, steps = 5) {
      for (const point of path(to, steps)) await send('pointermove', point)
      last = to
    },
    up: () => send('pointerup', last),
    cancel: () => send('pointercancel', last),
  }
}

/** Longer than the time a flick looks back over, so the release that follows is slow. */
const hold = (page: Page) => page.waitForTimeout(150)

const settled = (dialog: Locator) =>
  dialog.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations().map((a) => a.finished))
  })

const topOf = (dialog: Locator) =>
  dialog.evaluate((el) => el.getBoundingClientRect().top)

async function middle(part: Locator): Promise<Point> {
  const box = (await part.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

async function load(page: Page, path = '/sidepanel/') {
  await page.goto(path)
  await page.waitForFunction(() =>
    [...document.querySelectorAll('dialog[data-sf-dialog]')].every((d) =>
      d.hasAttribute('data-state'),
    ),
  )
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

/** Opens a sheet, records its changes, and waits until it has stopped moving. */
async function open(page: Page, id = 'sheet', trigger = `#open-${id}`) {
  const dialog = page.locator(`#${id}`)
  await dialog.evaluate((el) => {
    const w = window as unknown as { changes: string[] }
    w.changes = []
    el.addEventListener('sf:open-change', (event) => {
      const { open, reason } = (event as CustomEvent).detail
      w.changes.push(reason ? `${open} ${reason}` : String(open))
    })
  })
  await page.locator(trigger).click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await settled(dialog)
  return dialog
}

const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { changes: string[] }).changes)

const header = (dialog: Locator) => dialog.locator('.sf-dialog__header')

async function expectBack(dialog: Locator, top: number) {
  await settled(dialog)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  expect(await topOf(dialog)).toBeCloseTo(top, 0)
  expect(
    await dialog.evaluate((el) => [el.style.transform, el.style.transition]),
  ).toEqual(['', ''])
}

test('R-49: a swipe down by the title closes it once, with focus and the page as before', async ({
  page,
}) => {
  await load(page)
  await page.evaluate(() => window.scrollTo(0, 120))
  await page.locator('#open-sheet').scrollIntoViewIfNeeded()
  const scroll = await page.evaluate(() => window.scrollY)
  const dialog = await open(page)
  const heading = page.locator('main h1')
  const behind = await topOf(heading)
  const at = await middle(dialog.locator('.sf-dialog__title'))
  const top = await topOf(dialog)

  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 130 })
  await hold(page)
  // It follows the finger, less the 8px that made it a swipe, and the page stays still.
  expect((await topOf(dialog)) - top).toBeCloseTo(130 - 8, 0)
  expect(await topOf(heading)).toBe(behind)
  await finger.up()

  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(dialog).toBeHidden()
  expect(await changes(page)).toEqual(['true', 'false swipe'])
  await expect(page.locator('#open-sheet')).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
  await expect(page.locator('html')).not.toHaveAttribute('data-sf-scroll-lock')

  // It opens in its place again.
  await page.locator('#open-sheet').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expectBack(dialog, top)
})

test('R-81: while closing is blocked, a swipe does not move or close it', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  await dialog.evaluate((el) => (el.dataset.dismiss = 'off'))
  const at = await middle(dialog.locator('.sf-dialog__title'))
  const top = await topOf(dialog)
  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 130 })
  await hold(page)
  expect(await topOf(dialog)).toBeCloseTo(top, 0)
  await finger.up()
  await expectBack(dialog, top)
  expect(await changes(page)).toEqual(['true'])
})

test('R-49: the touch area is the top 44px, with a visible bar', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const box = (await header(dialog).boundingBox())!
  expect(box.y - top).toBeLessThanOrEqual(1)
  expect(box.height).toBeGreaterThanOrEqual(44)
  const style = await header(dialog).evaluate((el) => {
    const bar = getComputedStyle(el, '::before')
    return {
      touch: getComputedStyle(el).touchAction,
      width: bar.width,
      height: bar.height,
      color: bar.backgroundColor,
    }
  })
  expect(style).toEqual({
    touch: 'none',
    width: '44px',
    height: '5px',
    color: 'rgb(113, 113, 122)',
  })
  // The bar does not touch the title, and a finger on the bar's own place works.
  const title = (await dialog.locator('.sf-dialog__title').boundingBox())!
  expect(title.y - top).toBeGreaterThan(13)
  const at = { x: box.x + box.width / 2, y: top + 10 }
  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 130 })
  await finger.up()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
})

/** WCAG contrast of two opaque `rgb()` colours. */
function contrast(a: string, b: string): number {
  const luminance = (color: string) => {
    const [r, g, b] = color
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map((part) => {
        const c = Number(part) / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light! + 0.05) / (dark! + 0.05)
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`R-49: the bar has enough contrast (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await load(page)
    const dialog = await open(page)
    const [bar, behind, sheet] = await header(dialog).evaluate((el) => [
      getComputedStyle(el, '::before').backgroundColor,
      getComputedStyle(el).backgroundColor,
      getComputedStyle(el.closest('dialog')!).backgroundColor,
    ])
    // The header is see-through, so the bar is drawn on the sheet's own colour.
    expect(behind).toBe('rgba(0, 0, 0, 0)')
    for (const color of [bar, sheet]) expect(color).toMatch(/^rgb\(/)
    expect(contrast(bar!, sheet!)).toBeGreaterThanOrEqual(3)
  })
}

test('R-49: the bar is visible in forced colours', async ({ page }, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  const dialog = await open(page)
  const colors = await header(dialog).evaluate((el) => {
    const probe = document.body.appendChild(document.createElement('i'))
    probe.style.backgroundColor = 'CanvasText'
    const canvasText = getComputedStyle(probe).backgroundColor
    probe.remove()
    return {
      bar: getComputedStyle(el, '::before').backgroundColor,
      canvasText,
      sheet: getComputedStyle(el.closest('dialog')!).backgroundColor,
    }
  })
  expect(colors.bar).toBe(colors.canvasText)
  expect(colors.bar).not.toBe(colors.sheet)
})

test('R-50: a short drag, a cancelled touch and a drag up go back', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const at = await middle(dialog.locator('.sf-dialog__title'))

  let finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 85 })
  await hold(page)
  expect(await topOf(dialog)).toBeGreaterThan(top + 40)
  await finger.up()
  await expectBack(dialog, top)

  finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 160 })
  await hold(page)
  expect(await topOf(dialog)).toBeGreaterThan(top + 100)
  await finger.cancel()
  await expectBack(dialog, top)

  // Never above its place, also when the finger goes down first.
  finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 40 })
  await hold(page)
  expect(await topOf(dialog)).toBeGreaterThan(top + 20)
  await finger.move({ x: at.x, y: at.y - 60 })
  await hold(page)
  expect(await topOf(dialog)).toBeCloseTo(top, 0)
  await finger.up()
  await expectBack(dialog, top)

  // Sideways is not a swipe down.
  finger = await touch(page, at)
  await finger.move({ x: at.x + 120, y: at.y + 60 })
  await hold(page)
  expect(await topOf(dialog)).toBeCloseTo(top, 0)
  await finger.up()
  await expectBack(dialog, top)
  expect(await changes(page)).toEqual(['true'])
})

test('R-50: the swipe goes on when the element it started on leaves the page', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const title = dialog.locator('.sf-dialog__title')
  const at = await middle(title)
  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 40 })
  await hold(page)
  // As when React renders the title again as a new element.
  await title.evaluate((el) => el.replaceWith(el.cloneNode(true)))
  await finger.move({ x: at.x, y: at.y + 130 })
  await hold(page)
  expect((await topOf(dialog)) - top).toBeCloseTo(130 - 8, 0)
  await finger.up()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual(['true', 'false swipe'])
})

test('R-50: half of a short sheet is far enough', async ({ page }) => {
  await load(page, '/react/')
  const dialog = await open(page, 'react-sheet', '#react-open-sheet')
  // A sheet of 120px: half is 60px.
  await dialog.evaluate((el) => {
    el.style.height = '120px'
    el.style.minHeight = '0'
    el.style.boxSizing = 'border-box'
  })
  const at = await middle(dialog.locator('.sf-dialog__title'))
  const top = await topOf(dialog)
  let finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 45 })
  await hold(page)
  await finger.up()
  await expectBack(dialog, top)

  finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 75 })
  await hold(page)
  await finger.up()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  // React reports it once, with the reason.
  await expect(page.locator('#react-log')).toHaveText('true, false swipe')
})

/**
 * A touch on the sheet's title whose events have exactly these times (ms) and distances (px).
 * Sent by script everywhere: the test must decide the speed, not the machine it runs on.
 */
const timedSwipe = (dialog: Locator, steps: [time: number, y: number][]) =>
  dialog.evaluate((el, steps) => {
    const title = el.querySelector('.sf-dialog__title')!
    const box = title.getBoundingClientRect()
    const start = performance.now()
    const last = steps.length - 1
    steps.forEach(([time, y], i) => {
      const event = new PointerEvent(
        i === 0 ? 'pointerdown' : i === last ? 'pointerup' : 'pointermove',
        {
          pointerId: 9,
          pointerType: 'touch',
          isPrimary: true,
          bubbles: true,
          clientX: box.x + 5,
          clientY: box.y + 5 + y,
        },
      )
      Object.defineProperty(event, 'timeStamp', { value: start + time })
      title.dispatchEvent(event)
    })
  }, steps)

test('R-50: a quick flick closes it; a slow, paused or tiny one does not', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const back: [number, number][][] = [
    // Slow: 0.3 px/ms, up to the moment it is let go.
    [
      [0, 0],
      [50, 15],
      [100, 30],
      [150, 45],
      [200, 60],
      [201, 60],
    ],
    // Fast, then a short pause before letting go: over the whole touch it is still 0.55 px/ms.
    [
      [0, 0],
      [30, 45],
      [60, 90],
      [165, 90],
    ],
    // A hasty tap: fast, but only 15px.
    [
      [0, 0],
      [10, 15],
      [12, 15],
    ],
    // Down fast, then quickly up.
    [
      [0, 0],
      [60, 80],
      [200, 80],
      [240, 40],
      [241, 40],
    ],
  ]
  for (const steps of back) {
    await timedSwipe(dialog, steps)
    await expectBack(dialog, top)
  }
  expect(await changes(page)).toEqual(['true'])

  await timedSwipe(dialog, [
    [0, 0],
    [20, 20],
    [40, 40],
    [60, 60],
    [61, 60],
  ])
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual(['true', 'false swipe'])
})

test('R-51: it closes, and goes back, from where it was let go, with no jump', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const rest = await topOf(dialog)

  // In one task, with its transitions stopped where they start: no frame can come in between.
  const release = (distance: number, how: 'let go' | 'close button') =>
    dialog.evaluate(
      (el, [distance, how]) => {
        const title = el.querySelector('.sf-dialog__title')!
        const box = title.getBoundingClientRect()
        const start = performance.now()
        const send = (type: string, y: number, time: number) => {
          const event = new PointerEvent(type, {
            pointerId: 9,
            pointerType: 'touch',
            isPrimary: true,
            bubbles: true,
            clientX: box.x + 5,
            clientY: box.y + 5 + y,
          })
          Object.defineProperty(event, 'timeStamp', { value: start + time })
          title.dispatchEvent(event)
        }
        send('pointerdown', 0, 0)
        send('pointermove', 20, 100)
        send('pointermove', distance, 600)
        // Nothing reads the sheet's place here: that would do the core's own part for it.
        if (how === 'let go') send('pointerup', distance, 1000)
        else el.querySelector<HTMLButtonElement>('.sf-dialog__close')!.click()
        const moving = el
          .getAnimations()
          .filter((a) => a instanceof CSSTransition)
        for (const animation of moving) {
          animation.pause()
          animation.currentTime = 0
        }
        const released = el.getBoundingClientRect().top
        const opacity = getComputedStyle(el).opacity
        const transitions = moving.map((a) => a.transitionProperty).sort()
        for (const animation of moving) animation.play()
        return { released, opacity, transitions, state: el.dataset.state }
      },
      [distance, how] as const,
    )

  const back = await release(80, 'let go')
  expect(back.released - rest).toBeCloseTo(80 - 8, 0)
  expect(back).toMatchObject({ transitions: ['transform'], state: 'open' })
  await expectBack(dialog, rest)

  for (const how of ['let go', 'close button'] as const) {
    const closing = await release(150, how)
    expect(closing.released - rest, how).toBeCloseTo(150 - 8, 0)
    // It also fades out as usual, from fully visible.
    expect(closing, how).toMatchObject({
      transitions: ['opacity', 'transform'],
      opacity: '1',
      state: 'closing',
    })
    await expect(dialog).toHaveAttribute('data-state', 'closed')
    if (how === 'let go') {
      await page.locator('#open-sheet').click()
      await expectBack(dialog, rest)
    }
  }
  expect(await changes(page)).toEqual([
    'true',
    'false swipe',
    'true',
    'false button',
  ])
})

test('R-51: a sheet that is closing cannot be caught', async ({ page }) => {
  await load(page)
  const dialog = await open(page)
  const result = await dialog.evaluate((el) => {
    el.querySelector<HTMLButtonElement>('.sf-dialog__close')!.click()
    const title = el.querySelector('.sf-dialog__title')!
    for (const [type, y] of [
      ['pointerdown', 0],
      ['pointermove', 60],
    ] as const)
      title.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 9,
          pointerType: 'touch',
          isPrimary: true,
          bubbles: true,
          clientX: 50,
          clientY: 400 + y,
        }),
      )
    return {
      state: el.dataset.state,
      inline: [el.style.transform, el.style.transition],
      moving: el.getAnimations().length > 0,
    }
  })
  expect(result).toEqual({ state: 'closing', inline: ['', ''], moving: true })
  await expect(dialog).toHaveAttribute('data-state', 'closed')
})

test('R-51: caught while it still opens, it goes on from where it is', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const rest = await topOf(dialog)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')

  const caught = await dialog.evaluate((el) => {
    document.getElementById('open-sheet')!.click()
    void getComputedStyle(el).transform
    for (const animation of el.getAnimations()) {
      animation.pause()
      animation.currentTime = 40
    }
    const title = el.querySelector('.sf-dialog__title')!
    const before = el.getBoundingClientRect().top
    for (const [type, y] of [
      ['pointerdown', 0],
      ['pointermove', 8],
    ] as const)
      title.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 9,
          pointerType: 'touch',
          isPrimary: true,
          bubbles: true,
          clientX: 50,
          clientY: 400 + y,
        }),
      )
    const after = el.getBoundingClientRect().top
    title.dispatchEvent(
      new PointerEvent('pointercancel', {
        pointerId: 9,
        pointerType: 'touch',
        isPrimary: true,
        bubbles: true,
      }),
    )
    return { before, after }
  })
  expect(caught.before).toBeGreaterThan(rest + 20)
  expect(caught.after).toBeCloseTo(caught.before, 0)
  await expectBack(dialog, rest)
})

test('R-51: closed another way during a swipe, it closes once and is back in place next time', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const at = await middle(dialog.locator('.sf-dialog__title'))
  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 130 })
  await hold(page)
  expect(await topOf(dialog)).toBeGreaterThan(top + 90)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await finger.up()
  expect(await changes(page)).toEqual(['true', 'false escape'])

  await page.locator('#open-sheet').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expectBack(dialog, top)
})

test('R-51: a dialog destroyed during a swipe is left as it was, and stops following', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const at = await middle(dialog.locator('.sf-dialog__title'))
  const top = await topOf(dialog)
  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 60 })
  await hold(page)
  expect(await topOf(dialog)).toBeGreaterThan(top + 40)
  const inline = () =>
    dialog.evaluate((el) => [
      el.dataset.state,
      el.style.transform,
      el.style.transition,
    ])
  // The Astro component destroys its dialogs before a page swap.
  await page.evaluate(() =>
    document.dispatchEvent(new Event('astro:before-swap')),
  )
  expect(await inline()).toEqual([undefined, '', ''])
  await finger.move({ x: at.x, y: at.y + 130 })
  await hold(page)
  expect(await inline()).toEqual([undefined, '', ''])
  await finger.up()
  await expect(dialog).toBeHidden()
  await expect(page.locator('html')).not.toHaveAttribute('data-sf-scroll-lock')
})

test('R-51: under reduced motion it follows the finger, with no animation after it', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const at = await middle(dialog.locator('.sf-dialog__title'))
  const drag = async (distance: number) => {
    const finger = await touch(page, at)
    await finger.move({ x: at.x, y: at.y + distance })
    await hold(page)
    expect(await topOf(dialog)).toBeGreaterThan(top + 30)
    await dialog.evaluate((el) => {
      const w = window as unknown as { ran: number }
      w.ran = 0
      el.addEventListener('transitionrun', () => w.ran++)
    })
    await finger.up()
    return finger
  }
  await drag(80)
  await expectBack(dialog, top)
  await drag(150)
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(
    await page.evaluate(() => (window as unknown as { ran: number }).ran),
  ).toBe(0)
})

test('R-52: × still works by tap; a drag from it is a swipe, not a press', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const at = await middle(dialog.locator('.sf-dialog__close'))

  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 60 })
  await hold(page)
  expect(await topOf(dialog)).toBeGreaterThan(top + 30)
  // Back to where it started, where a press would count.
  await finger.move(at)
  await hold(page)
  await finger.up()
  await page.waitForTimeout(100)
  await expectBack(dialog, top)

  await dialog.locator('.sf-dialog__close').tap()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual(['true', 'false button'])
})

test('R-52: a tap on × that moves a little is still a press', async ({
  page,
}) => {
  test.skip(!isChromium(page), 'needs a real touch')
  await load(page)
  const dialog = await open(page)
  const at = await middle(dialog.locator('.sf-dialog__close'))
  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 5 })
  await finger.up()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual(['true', 'false button'])
})

test('R-52: dragging the content does not move the sheet', async ({ page }) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const body = dialog.locator('.sf-dialog__body')
  const box = (await body.boundingBox())!
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 }

  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y + 160 })
  await hold(page)
  expect(await topOf(dialog)).toBeCloseTo(top, 0)
  await finger.up()
  await expectBack(dialog, top)
  expect(await changes(page)).toEqual(['true'])
})

test('R-52: the content still scrolls by touch', async ({ page }) => {
  test.skip(!isChromium(page), 'needs a real touch')
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const body = dialog.locator('.sf-dialog__body')
  const at = await middle(body)
  const finger = await touch(page, at)
  await finger.move({ x: at.x, y: at.y - 160 }, 10)
  await finger.up()
  await expect
    .poll(() => body.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(50)
  await expectBack(dialog, top)
})

test('R-52: only a touch moves it, and not one on a field in the header', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const at = await middle(dialog.locator('.sf-dialog__title'))

  for (const pointerType of ['mouse', 'pen']) {
    const pointer = await touch(page, at, pointerType)
    await pointer.move({ x: at.x, y: at.y + 160 })
    expect(await topOf(dialog), pointerType).toBeCloseTo(top, 0)
    await pointer.up()
  }
  await expectBack(dialog, top)

  await dialog.locator('.sf-dialog__title').evaluate((el) => {
    const range = document.createElement('input')
    range.type = 'range'
    range.id = 'header-range'
    el.after(range)
  })
  const field = await middle(dialog.locator('#header-range'))
  const finger = await touch(page, field)
  await finger.move({ x: field.x, y: field.y + 160 })
  await hold(page)
  expect(await topOf(dialog)).toBeCloseTo(top, 0)
  await finger.up()
  await expectBack(dialog, top)
})

test('R-52: only editable text in the header keeps its touch', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const top = await topOf(dialog)
  const title = dialog.locator('.sf-dialog__title')
  const at = await middle(title)
  for (const [value, moves] of [
    ['true', false],
    ['plaintext-only', false],
    ['false', true],
  ] as const) {
    await title.evaluate(
      (el, value) => el.setAttribute('contenteditable', value),
      value,
    )
    const finger = await touch(page, at)
    await finger.move({ x: at.x, y: at.y + 60 })
    await hold(page)
    expect((await topOf(dialog)) - top, value).toBeCloseTo(moves ? 52 : 0, 0)
    await finger.up()
    await expectBack(dialog, top)
  }
})

for (const c of [
  {
    name: 'Astro, turned off',
    path: '/sidepanel/',
    id: 'sheet-no-swipe',
    trigger: '#open-sheet-no-swipe',
  },
  {
    name: 'React, turned off',
    path: '/react/',
    id: 'react-sheet-no-swipe',
    trigger: '#react-open-sheet-no-swipe',
  },
  {
    name: 'a sidepanel',
    path: '/sidepanel/',
    id: 'sidepanel-end',
    trigger: '#open-sidepanel-end',
  },
  {
    name: 'a modal',
    path: '/modal/',
    id: 'demo-modal',
    trigger: '#open-modal',
  },
]) {
  test(`R-52: ${c.name}: no bar and no swipe`, async ({ page }) => {
    await load(page, c.path)
    const dialog = await open(page, c.id, c.trigger)
    const top = await topOf(dialog)
    expect(
      await header(dialog).evaluate((el) => [
        getComputedStyle(el, '::before').content,
        getComputedStyle(el).touchAction,
      ]),
    ).toEqual(['none', 'auto'])
    const at = await middle(dialog.locator('.sf-dialog__title'))
    const finger = await touch(page, at)
    await finger.move({ x: at.x, y: at.y + 160 })
    await hold(page)
    expect(await topOf(dialog)).toBeCloseTo(top, 0)
    await finger.up()
    await expectBack(dialog, top)
    expect(await changes(page)).toEqual(['true'])
  })
}

test.describe('mainly used with a mouse', () => {
  test.use({ hasTouch: false, isMobile: false })

  test('R-49: no bar, and a touch does not move it', async ({ page }) => {
    await load(page)
    expect(
      await page.evaluate(() => matchMedia('(pointer: coarse)').matches),
    ).toBe(false)
    const dialog = await open(page)
    const top = await topOf(dialog)
    expect(
      await header(dialog).evaluate(
        (el) => getComputedStyle(el, '::before').content,
      ),
    ).toBe('none')
    await timedSwipe(dialog, [
      [0, 0],
      [50, 80],
      [100, 160],
      [101, 160],
    ])
    await expectBack(dialog, top)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('R-49: there is no bar', async ({ page }) => {
    await page.goto('/sidepanel/')
    expect(
      await page
        .locator('#sheet .sf-dialog__header')
        .evaluate((el) => [
          matchMedia('(pointer: coarse)').matches,
          getComputedStyle(el, '::before').content,
        ]),
    ).toEqual([true, 'none'])
  })
})

test('R-96: a touch that starts on a header action never moves the sheet; the title still swipes', async ({
  page,
}) => {
  // The order panel of SUB-46/47 is a sheet below 768px, with ‹ › in its header.
  await page.setViewportSize({ width: 390, height: 800 })
  await load(page, '/sidepanel/beside/')
  const dialog = await open(page, 'item-panel', '#order-2')
  const top = await topOf(dialog)

  const start = await middle(dialog.locator('#item-next'))
  const finger = await touch(page, start)
  await finger.move({ x: start.x, y: start.y + 60 })
  expect(await topOf(dialog)).toBeCloseTo(top, 0)
  await finger.move({ x: start.x, y: start.y + 200 })
  await hold(page)
  await finger.up()
  await expectBack(dialog, top)

  const title = await middle(header(dialog).locator('.sf-dialog__title'))
  const swipe = await touch(page, title)
  await swipe.move({ x: title.x, y: title.y + 200 })
  await hold(page)
  await swipe.up()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  expect(await changes(page)).toEqual(['true', 'false swipe'])
})
