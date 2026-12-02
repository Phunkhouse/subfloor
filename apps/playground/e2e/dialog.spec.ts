import { expect, test, type Locator, type Page } from '@playwright/test'

// Requirements R-01 to R-09 in docs/SPEC.md, for every placement, both adapters and the mobile nav.

interface Case {
  name: string
  path: string
  trigger: string
  dialog: string
}

const cases: Case[] = [
  {
    name: 'Astro modal',
    path: '/modal/',
    trigger: '#open-modal',
    dialog: '#demo-modal',
  },
  {
    name: 'Astro sidepanel',
    path: '/sidepanel/',
    trigger: '#open-sidepanel-end',
    dialog: '#sidepanel-end',
  },
  {
    name: 'Astro sheet',
    path: '/sidepanel/',
    trigger: '#open-sheet',
    dialog: '#sheet',
  },
  {
    name: 'Astro mobile nav',
    path: '/mobile-nav/',
    trigger: '#open-nav',
    dialog: '#site-nav',
  },
  {
    name: 'React modal',
    path: '/react/',
    trigger: '#react-open-modal',
    dialog: 'dialog[aria-labelledby]:has(h2:text-is("React modal"))',
  },
]

const isMobile = (projectName: string) => projectName.startsWith('mobile-')

/** Loads the page with the script running, scrolled a little (the triggers stay in view). */
async function load(page: Page, path: string) {
  await page.goto(path)
  await page.waitForFunction(() =>
    [...document.querySelectorAll('dialog[data-sf-dialog]')].every((d) =>
      d.hasAttribute('data-state'),
    ),
  )
  // The header's script sets `data-state` on React's dialogs too, before React hydrates: until
  // then, a click on a React button does nothing.
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
  await page.evaluate(() => window.scrollTo(0, 120))
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0)
}

async function open(page: Page, c: Case): Promise<Locator> {
  await page.locator(c.trigger).click()
  const dialog = page.locator(c.dialog)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(dialog).toBeVisible()
  return dialog
}

async function expectClosed(dialog: Locator) {
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(dialog).toBeHidden()
}

const top = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => el.getBoundingClientRect().top)

/**
 * Waits until the dialog has stopped moving: call it before measuring anything in it. `data-state`
 * says `open` while it still slides in, and WebKit under load can even draw it further out than
 * when it was measured, so a press meant for its title lands on the backdrop (SUB-16, SUB-19).
 */
const settled = (dialog: Locator) =>
  dialog.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations().map((a) => a.finished))
  })

/**
 * A point on the backdrop: the middle of the widest strip of screen outside the dialog's box,
 * measured once the dialog has stopped moving. A sidepanel still sliding in used to give a point that
 * ended up inside it: on a phone it leaves only 9 px of backdrop (SUB-16).
 */
async function backdropPoint(
  dialog: Locator,
): Promise<{ x: number; y: number }> {
  await settled(dialog)
  const box = await dialog.boundingBox()
  if (!box) throw new Error('dialog has no box')
  const { width, height } = dialog.page().viewportSize()!
  const strips = [
    { size: box.y, x: width / 2, y: box.y / 2 },
    {
      size: height - (box.y + box.height),
      x: width / 2,
      y: (box.y + box.height + height) / 2,
    },
    { size: box.x, x: box.x / 2, y: height / 2 },
    {
      size: width - (box.x + box.width),
      x: (box.x + box.width + width) / 2,
      y: height / 2,
    },
  ]
  const widest = strips.reduce((a, b) => (b.size > a.size ? b : a))
  if (widest.size < 2) throw new Error('no backdrop left to press')
  return { x: widest.x, y: widest.y }
}

for (const c of cases) {
  test.describe(c.name, () => {
    test.beforeEach(async ({ page }) => load(page, c.path))

    test('R-01: the page does not scroll behind it, and keeps its place after', async ({
      page,
    }, info) => {
      await page.locator(c.trigger).scrollIntoViewIfNeeded()
      const before = await page.evaluate(() => window.scrollY)
      expect(before).toBeGreaterThan(0)
      const filler = 'main > .filler > p:last-child'
      const dialog = await open(page, c)
      const fillerTop = await top(page, filler)

      // Script, wheel and (on a phone in Chromium) a real touch scroll gesture.
      await page.evaluate(() => window.scrollBy(0, 300))
      if (!isMobile(info.project.name)) {
        const point = await backdropPoint(dialog)
        await page.mouse.move(point.x, point.y)
        await page.mouse.wheel(0, 600)
      } else if (info.project.name === 'mobile-chromium') {
        const cdp = await page.context().newCDPSession(page)
        const point = await backdropPoint(dialog)
        await cdp.send('Input.synthesizeScrollGesture', {
          x: point.x,
          y: point.y,
          yDistance: -400,
          gestureSourceType: 'touch',
        })
      }
      await page.waitForTimeout(150)
      // Without a classic scrollbar the lock puts a script's scroll back from the `scroll` event
      // (decision 0021), which a browser sends as it draws a frame. Headless WebKit on Linux (CI)
      // draws none, so the event never comes there (as for R-15): send it as a browser would. Where
      // the page is pinned, or already put back, it changes nothing.
      await page.evaluate(() => window.dispatchEvent(new Event('scroll')))
      expect(await top(page, filler)).toBe(fillerTop)
      await expect(page.locator('html')).toHaveAttribute(
        'data-sf-scroll-lock',
        '',
      )

      await page.keyboard.press('Escape')
      await expectClosed(dialog)
      expect(await page.evaluate(() => window.scrollY)).toBe(before)
      await expect(page.locator('html')).not.toHaveAttribute(
        'data-sf-scroll-lock',
      )
    })

    test('R-01: without a classic scrollbar, opening leaves the page and its scroll position where they are (SUB-49)', async ({
      page,
    }) => {
      const classic = await page.evaluate(
        () => window.innerWidth - document.documentElement.clientWidth > 0,
      )
      test.skip(classic, 'a classic scrollbar: the body is pinned (R-02)')
      await page.locator(c.trigger).scrollIntoViewIfNeeded()
      const before = await page.evaluate(() => window.scrollY)
      expect(before).toBeGreaterThan(0)
      // Pinning the body set the page's scroll position to 0, which iOS Safari drew late: the page
      // jumped to the top and back as the modal opened.
      await open(page, c)
      expect(
        await page.evaluate(() => [
          getComputedStyle(document.body).position,
          window.scrollY,
        ]),
      ).toEqual(['static', before])
    })

    test('R-02: the content does not move sideways when the scrollbar goes', async ({
      page,
    }, info) => {
      test.skip(isMobile(info.project.name), 'phones have overlay scrollbars')
      // macOS shows overlay scrollbars that take no space; a styled scrollbar takes space in both
      // engines, as it does on Windows and Linux.
      await page.addStyleTag({
        content:
          '::-webkit-scrollbar { width: 15px; } ::-webkit-scrollbar-thumb { background: #888; }',
      })
      const scrollbar = () =>
        page.evaluate(
          () => window.innerWidth - document.documentElement.clientWidth,
        )
      if (info.project.name === 'chromium') {
        await expect
          .poll(scrollbar, {
            message: 'a classic scrollbar, or the test proves nothing',
          })
          .toBeGreaterThan(0)
      } else {
        // WebKit and Firefox on macOS keep overlay scrollbars even when styled; on Linux (CI) they
        // may have classic ones.
        await page.waitForTimeout(100)
        test.skip(
          (await scrollbar()) === 0,
          'overlay scrollbars: nothing to measure here',
        )
      }

      const heading = page.locator('main h1')
      const before = await heading.evaluate((el) =>
        el.getBoundingClientRect().toJSON(),
      )
      await open(page, c)
      const during = await heading.evaluate((el) =>
        el.getBoundingClientRect().toJSON(),
      )
      expect(during.left).toBe(before.left)
      expect(during.width).toBe(before.width)
    })

    test('R-07: focus moves in, stays in, and goes back to the trigger', async ({
      page,
    }) => {
      const dialog = await open(page, c)
      // Native modal behaviour, kept on purpose: after the last control, Tab may pass through the
      // browser's own UI (the document loses focus; Firefox focuses the document itself, the
      // body) and comes back into the dialog. It never reaches a control on the page behind it.
      const inside = () =>
        dialog.evaluate(
          (el) =>
            el.contains(document.activeElement) ||
            !document.hasFocus() ||
            document.activeElement === document.body,
        )
      expect(
        await dialog.evaluate((el) => el.contains(document.activeElement)),
      ).toBe(true)
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab')
        expect(await inside(), `after Tab ${i + 1}`).toBe(true)
      }
      for (let i = 0; i < 3; i++) {
        await page.keyboard.press('Shift+Tab')
        expect(await inside(), `after Shift+Tab ${i + 1}`).toBe(true)
      }
      await page.keyboard.press('Escape')
      await expectClosed(dialog)
      await expect(page.locator(c.trigger)).toBeFocused()
    })

    test('R-07: Tab comes back into the dialog after leaving the last control', async ({
      page,
    }) => {
      const dialog = await open(page, c)
      const seen = new Set<string>()
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab')
        seen.add(
          await dialog.evaluate((el) =>
            el.contains(document.activeElement)
              ? 'dialog'
              : document.hasFocus() && document.activeElement !== document.body
                ? 'page'
                : 'ui',
          ),
        )
      }
      expect(seen.has('dialog')).toBe(true)
      expect(seen.has('page')).toBe(false)
    })

    test('R-03: Escape, the close button and the backdrop close it; a drag out does not', async ({
      page,
    }, info) => {
      let dialog = await open(page, c)
      await page.keyboard.press('Escape')
      await expectClosed(dialog)

      dialog = await open(page, c)
      await dialog.locator('.sf-dialog__close').click()
      await expectClosed(dialog)

      dialog = await open(page, c)
      const point = await backdropPoint(dialog)
      await page.mouse.click(point.x, point.y)
      await expectClosed(dialog)

      if (!isMobile(info.project.name)) {
        dialog = await open(page, c)
        await settled(dialog)
        const title = await dialog.locator('.sf-dialog__title').boundingBox()
        await page.mouse.move(title!.x + 5, title!.y + 5)
        await page.mouse.down()
        await page.mouse.move(point.x, point.y, { steps: 5 })
        await page.mouse.up()
        await page.waitForTimeout(100)
        await expect(dialog).toHaveAttribute('data-state', 'open')
      }
    })

    test('R-08: the page behind it is inert', async ({ page }) => {
      await open(page, c)
      const result = await page.evaluate(() => {
        const button = document.getElementById('background-button')!
        button.focus()
        const box = button.getBoundingClientRect()
        const hit = document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2,
        )
        return {
          focused: document.activeElement === button,
          hit: hit === button,
        }
      })
      expect(result).toEqual({ focused: false, hit: false })
    })
  })
}

test.describe('Behaviour details', () => {
  test('R-04: React calls onOpenChange once per user change, never for its own', async ({
    page,
  }) => {
    await load(page, '/react/')
    const log = page.locator('#react-log')
    const c = cases.find((x) => x.name === 'React modal')!
    let dialog = await open(page, c)
    await expect(log).toHaveText('none')
    await page.keyboard.press('Escape')
    await expectClosed(dialog)
    await expect(log).toHaveText('false escape')

    // It opens again after the browser closed it, and closing from state is not reported.
    dialog = await open(page, c)
    await page.locator('#react-close').click()
    await expectClosed(dialog)
    await expect(log).toHaveText('false escape')

    dialog = await open(page, c)
    await dialog.getByRole('button', { name: 'Close', exact: true }).click()
    await expectClosed(dialog)
    await expect(log).toHaveText('false escape, false button')
  })

  test('R-04: a React dialog opened by a commandfor button reports it', async ({
    page,
  }) => {
    await load(page, '/react/')
    await page.locator('#react-open-sheet').click()
    const sheet = page.locator('#react-sheet')
    await expect(sheet).toHaveAttribute('data-state', 'open')
    await page.keyboard.press('Escape')
    await expectClosed(sheet)
  })

  test('R-04: a React dialog opened and closed at once does not reopen itself', async ({
    page,
  }) => {
    // The adapter keeps React state and the core in step. Opened by a commandfor button and closed
    // before React ran its effects, an effect for the old state reopened it (then React closed it
    // again as "api"). Repeated, because it depends on timing.
    await load(page, '/react/')
    const sheet = page.locator('#react-sheet')
    await sheet.evaluate((el) => {
      const w = window as unknown as { changes: string[] }
      w.changes = []
      el.addEventListener('sf:open-change', (event) => {
        const { open, reason } = (event as CustomEvent).detail
        w.changes.push(reason ? `${open} ${reason}` : String(open))
      })
    })
    const button = page.locator('#react-open-sheet')
    for (let i = 0; i < 15; i++) {
      await button.focus()
      await page.keyboard.press('Enter')
      await page.keyboard.press('Escape')
      await expect(sheet).toHaveAttribute('data-state', 'closed')
    }
    await page.waitForTimeout(100)
    const changes = await page.evaluate(
      () => (window as unknown as { changes: string[] }).changes,
    )
    // One open and one close per round, nothing more: a reopen adds a pair. The close reason is
    // not checked: Chromium may close a dialog itself on a quick Escape ("api", see dialog.ts).
    expect(changes).toHaveLength(30)
    expect(changes.filter((_, i) => i % 2 === 0)).toEqual(
      Array(15).fill('true'),
    )
    expect(changes.every((c, i) => (i % 2 === 0) === (c === 'true'))).toBe(true)
    await expect(sheet).toHaveAttribute('data-state', 'closed')
  })

  test('R-05: a long dialog scrolls inside, and its end does not scroll the page', async ({
    page,
  }, info) => {
    test.skip(isMobile(info.project.name), 'needs a mouse wheel')
    await load(page, '/modal/')
    const before = await top(page, 'main h1')
    const dialog = await open(page, {
      name: 'long',
      path: '/modal/',
      trigger: '#open-long-modal',
      dialog: '#long-modal',
    })
    const body = dialog.locator('.sf-dialog__body')
    const box = (await body.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.wheel(0, 5000)
    await expect
      .poll(() => body.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0)
    await page.mouse.wheel(0, 2000)
    await page.waitForTimeout(150)
    expect(await top(page, 'main h1')).toBe(before)
  })

  test('R-05: a sheet stays within its maximum height', async ({ page }) => {
    await load(page, '/sidepanel/')
    const dialog = await open(page, cases[2]!)
    const height = (await dialog.boundingBox())!.height
    const viewport = page.viewportSize()!.height
    expect(height).toBeLessThanOrEqual(Math.ceil(viewport * 0.9) + 1)
  })

  test('R-06: closing passes through data-state="closing" before leaving', async ({
    page,
  }) => {
    await load(page, '/modal/')
    const dialog = await open(page, cases[0]!)
    await dialog.evaluate((el) => {
      ;(window as unknown as { states: string[] }).states = []
      new MutationObserver(() =>
        (window as unknown as { states: string[] }).states.push(
          el.dataset.state ?? '',
        ),
      ).observe(el, { attributeFilter: ['data-state'] })
    })
    await page.keyboard.press('Escape')
    await expectClosed(dialog)
    expect(
      await page.evaluate(
        () => (window as unknown as { states: string[] }).states,
      ),
    ).toEqual(['closing', 'closed'])
  })

  test('R-06: a closing that gets no frames still finishes', async ({
    page,
  }) => {
    // A page that draws no frames (headless WebKit on Linux under load) never finishes the
    // closing transition; the dialog stayed "closing" on the page (SUB-16). Frozen here on purpose.
    await load(page, '/modal/')
    const dialog = await open(page, cases[0]!)
    await dialog.evaluate((el) => {
      el.querySelector<HTMLButtonElement>('.sf-dialog__close')!.click()
      // Same task: the closing transitions exist now; stop them where they are.
      for (const animation of el.getAnimations()) animation.pause()
    })
    await expect(dialog).toHaveAttribute('data-state', 'closed', {
      timeout: 2000,
    })
  })

  test('R-06: under reduced motion it closes without waiting', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page, '/modal/')
    const dialog = await open(page, cases[0]!)
    const duration = await dialog.evaluate(
      (el) => getComputedStyle(el).transitionDuration,
    )
    expect(duration.split(',').every((d) => parseFloat(d) === 0)).toBe(true)
    await page.keyboard.press('Escape')
    await expectClosed(dialog)
  })

  test('R-09: project CSS overrides the kit without !important', async ({
    page,
  }) => {
    await load(page, '/modal/')
    const dialog = await open(page, {
      name: 'custom',
      path: '/modal/',
      trigger: '#open-custom-modal',
      dialog: '#custom-modal',
    })
    const style = await dialog.evaluate((el) => {
      const s = getComputedStyle(el)
      return {
        width: el.getBoundingClientRect().width,
        radius: s.borderTopLeftRadius,
      }
    })
    expect(style.width).toBe(320)
    expect(style.radius).toBe('0px')
  })

  test('the form in the footer closes it and sets returnValue', async ({
    page,
  }) => {
    await load(page, '/modal/')
    const dialog = await open(page, cases[0]!)
    await dialog.getByRole('button', { name: 'Delete project' }).click()
    await expectClosed(dialog)
    expect(
      await dialog.evaluate((el) => (el as HTMLDialogElement).returnValue),
    ).toBe('delete')
  })
})
