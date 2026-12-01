import { expect, test, type Locator, type Page } from '@playwright/test'

// Popover and Menu: requirements R-16 to R-20 in docs/SPEC.md (R-21 in no-js.spec.ts).

async function load(page: Page) {
  await page.goto('/popover/')
  // data-state appears once the core's script has picked the popovers up.
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-sf-popover], [data-sf-menu]')].every(
      (el) => el.hasAttribute('data-state'),
    ),
  )
}

/** Records every sf:open-change of `selector` in `window.changes`. */
async function recordChanges(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const w = window as unknown as { changes: string[] }
    w.changes = []
    el.addEventListener('sf:open-change', (event) => {
      const { open, reason } = (event as CustomEvent).detail
      w.changes.push(reason ? `${open} ${reason}` : String(open))
    })
  })
}

const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { changes: string[] }).changes)

const box = async (locator: Locator) => {
  const b = await locator.boundingBox()
  if (!b) throw new Error('no box')
  return b
}

const focusedText = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent?.trim() ?? '')

/**
 * Open and done moving: call it before a click inside a panel. `data-state` says `open` while the
 * panel still animates in. A click then is "not stable", and Playwright's retries scroll the page
 * even when the item is on screen. If the click then lands outside the panel, the browser closes
 * it and the click times out (SUB-17).
 */
async function expectSettled(panel: Locator) {
  await expect(panel).toHaveAttribute('data-state', 'open')
  await expect
    .poll(() => panel.evaluate((el) => el.getAnimations().length))
    .toBe(0)
}

test('R-16: a popover inside a box that clips is shown whole', async ({
  page,
}) => {
  await load(page)
  const trigger = page.locator('#clipped-popover-trigger')
  await trigger.scrollIntoViewIfNeeded()
  await trigger.click()
  const panel = page.locator('#clipped-popover')
  await expect(panel).toHaveAttribute('data-state', 'open')
  const clip = await box(page.locator('#clip-box'))
  const b = await box(panel)
  // Larger than the box and reaching past it (below, or above where it flipped).
  expect(b.height).toBeGreaterThan(clip.height)
  expect(b.y < clip.y || b.y + b.height > clip.y + clip.height).toBe(true)
  const hit = await panel.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const at = document.elementFromPoint(r.left + r.width / 2, r.bottom - 8)
    return !!at && el.contains(at)
  })
  expect(hit).toBe(true)
})

test('R-17: it opens below its button, and above it near the bottom of the screen', async ({
  page,
}) => {
  await load(page)
  const trigger = page.locator('#actions-menu-trigger')
  const menu = page.locator('#actions-menu')
  await trigger.click()
  await expect(menu).toHaveAttribute('data-state', 'open')
  let t = await box(trigger)
  let m = await box(menu)
  expect(m.y).toBeGreaterThanOrEqual(t.y + t.height - 1)
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()

  // Make the screen end just below the button: no room under it.
  t = await box(trigger)
  await page.setViewportSize({
    width: page.viewportSize()!.width,
    height: Math.ceil(t.y + t.height + 12),
  })
  await trigger.click()
  await expect(menu).toHaveAttribute('data-state', 'open')
  t = await box(trigger)
  m = await box(menu)
  expect(m.y + m.height).toBeLessThanOrEqual(t.y + 1)
})

for (const width of [390, 1024]) {
  test.describe(`${width}px wide`, () => {
    test.use({ viewport: { width, height: 800 } })

    test('R-17: at the end edge it lines up with the end of its button instead of squeezing', async ({
      page,
    }) => {
      await load(page)
      const trigger = page.locator('#edge-popover-trigger')
      await trigger.scrollIntoViewIfNeeded()
      await trigger.click()
      const panel = page.locator('#edge-popover')
      await expect(panel).toHaveAttribute('data-state', 'open')
      const t = await box(trigger)
      const b = await box(panel)
      expect(b.x).toBeGreaterThanOrEqual(0)
      expect(Math.abs(b.x + b.width - (t.x + t.width))).toBeLessThan(1)
      // Its natural width: the text does not wrap to fit the room left of the edge.
      const lines = await panel
        .locator('.popover-note')
        .evaluate(
          (el) =>
            el.getClientRects().length === 1 &&
            el.getBoundingClientRect().height <
              2 * parseFloat(getComputedStyle(el).lineHeight || '20'),
        )
      expect(lines).toBe(true)
    })
  })
}

test.describe('short screen', () => {
  test.use({ viewport: { width: 1024, height: 320 } })

  test('R-17: too tall for either side, it stays on screen and scrolls inside', async ({
    page,
  }) => {
    await load(page)
    const trigger = page.locator('#actions-menu-trigger')
    // The button in the middle: less room above and below than the menu needs.
    await trigger.evaluate((el) => {
      const r = el.getBoundingClientRect()
      window.scrollBy(0, r.top + r.height / 2 - window.innerHeight / 2)
    })
    await trigger.click()
    const menu = page.locator('#actions-menu')
    await expect(menu).toHaveAttribute('data-state', 'open')
    const m = await box(menu)
    expect(m.y).toBeGreaterThanOrEqual(0)
    expect(m.y + m.height).toBeLessThanOrEqual(320 + 1)
    // Beside the button, not over it: Firefox would otherwise keep it on screen by covering the
    // button (review of #14).
    const t = await box(trigger)
    const beside = m.y >= t.y + t.height - 1 || m.y + m.height <= t.y + 1
    expect(beside).toBe(true)
    expect(
      await menu.evaluate((el) => el.scrollHeight > el.clientHeight + 1),
    ).toBe(true)
  })
})

type Placement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
type Dir = 'ltr' | 'rtl'
const placements: Placement[] = [
  'bottom-start',
  'bottom-end',
  'top-start',
  'top-end',
]
/** The directions of the root and the body, of which browsers may use either for the page. */
const pages: [string, Dir, Dir][] = [
  ['left-to-right page', 'ltr', 'ltr'],
  ['right-to-left page', 'rtl', 'rtl'],
  ['page with a right-to-left body', 'ltr', 'rtl'],
]

/** Where a panel is, seen from its button, and whether all of it is on the screen. */
const placeOf = (page: Page, id: string) =>
  page.evaluate((id) => {
    const t = document.getElementById(`${id}-trigger`)!.getBoundingClientRect()
    const panel = document.getElementById(id)!
    const p = panel.getBoundingClientRect()
    const near = (a: number, b: number) => Math.abs(a - b) < 1.5
    const gap = 4
    return {
      side: near(p.left, t.left)
        ? 'left'
        : near(p.right, t.right)
          ? 'right'
          : near(p.left + p.width / 2, document.documentElement.clientWidth / 2)
            ? 'middle'
            : `${p.left - t.left}px off`,
      level: near(p.top, t.bottom + gap)
        ? 'below'
        : near(p.bottom, t.top - gap)
          ? 'above'
          : `${p.top - t.bottom}px off`,
      whole:
        p.left >= -1 &&
        p.top >= -1 &&
        p.right <= innerWidth + 1 &&
        p.bottom <= innerHeight + 1,
      scrolls: panel.scrollHeight > panel.clientHeight + 1,
    }
  }, id)

/**
 * Plain HTML in a part of its own, without the kit's script: CSS places it. A new panel each time,
 * as browsers remember the last place that fitted.
 */
async function plain(
  page: Page,
  options: {
    part: Dir
    placement?: Placement | undefined
    x: number
    y: number
    height?: number
    width?: number
    /** Only CSS `direction`, without `dir`. */
    css?: boolean
  },
) {
  await page.evaluate((o) => {
    document.getElementById('plain-part')?.remove()
    const part = document.createElement('div')
    part.id = 'plain-part'
    // In the page, not fixed: in Firefox, scrolling it matters (R-17).
    part.style.cssText = `position: absolute; left: ${o.x + scrollX}px; top: ${o.y + scrollY}px; width: 100px; z-index: 99`
    if (o.css) part.style.direction = o.part
    else part.dir = o.part
    part.innerHTML = `<button id="plain-trigger" type="button" popovertarget="plain" style="anchor-name: --plain; box-sizing: border-box; width: 100px; height: 40px; margin: 0">Open</button>
      <div id="plain" class="sf-popover" popover="auto" style="position-anchor: --plain; --sf-popover-max-height: 1200px">
        <div style="width: ${o.width ?? 250}px; height: ${o.height ?? 80}px"></div>
      </div>`
    document.body.append(part)
    const panel = document.getElementById('plain')!
    if (o.placement) panel.dataset.placement = o.placement
    document.getElementById('plain-trigger')!.click()
  }, options)
  await expect(page.locator('#plain')).toBeVisible()
  return placeOf(page, 'plain')
}

test.describe('R-17: in parts of the page that run the other way', () => {
  test.use({ viewport: { width: 1000, height: 900 } })

  for (const [name, root, body] of pages)
    for (const part of ['ltr', 'rtl'] as const) {
      const start = part === 'ltr' ? 'left' : 'right'
      const end = part === 'ltr' ? 'right' : 'left'

      test(`all components line up with their button, by the direction of their part (${part} part, ${name})`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await load(page)
        await expect(
          page.getByRole('region', { name: 'React demo' }),
        ).toHaveAttribute('data-hydrated', '')
        await page.evaluate(
          ([root, body]) => {
            document.documentElement.dir = root
            document.body.dir = body
          },
          [root, body] as const,
        )
        // Astro, then React (not moved: React owns its place in the page).
        for (const id of [
          'filter-popover',
          'actions-menu',
          'react-popover',
          'react-menu',
        ])
          for (const placement of placements) {
            const panel = page.locator(`#${id}`)
            await panel.evaluate(
              (el, [part, placement]) => {
                const trigger = document.getElementById(`${el.id}-trigger`)!
                trigger.parentElement!.dir = part
                // Room on all sides, so that it does not have to move to fit.
                trigger.style.cssText +=
                  '; position: fixed; left: 450px; top: 420px; width: 120px'
                ;(el as HTMLElement).dataset.placement = placement
                trigger.click()
              },
              [part, placement] as const,
            )
            await expect(panel).toHaveAttribute('data-state', 'open')
            expect(await placeOf(page, id), `${id} ${placement}`).toMatchObject(
              {
                side: placement.endsWith('start') ? start : end,
                level: placement.startsWith('bottom') ? 'below' : 'above',
                whole: true,
              },
            )
            await panel.evaluate((el) => (el as HTMLElement).hidePopover())
            await expect(panel).toHaveAttribute('data-state', 'closed')
          }
      })

      test(`plain HTML without the script, also at the edges and when too tall (${part} part, ${name})`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await load(page)
        await page.evaluate(
          ([root, body]) => {
            document.documentElement.dir = root
            document.body.dir = body
          },
          [root, body] as const,
        )
        expect(await plain(page, { part, x: 450, y: 400 })).toMatchObject({
          side: start,
          level: 'below',
        })
        expect(
          await plain(page, { part, x: 450, y: 400, css: true }),
        ).toMatchObject({ side: start, level: 'below' })
        for (const placement of placements) {
          const side = placement.endsWith('start') ? start : end
          const level = placement.startsWith('bottom') ? 'below' : 'above'
          const at = (x: number, y: number, height?: number) =>
            plain(page, { part, placement, x, y, ...(height && { height }) })
          const is = async (
            what: string,
            found: ReturnType<typeof at>,
            wanted: object,
          ) =>
            expect(await found, `${placement}: ${what}`).toMatchObject({
              whole: true,
              ...wanted,
            })
          await is('room on all sides', at(450, 400), { side, level })
          // Not at the very edge: Chromium's scrollbar takes 15px there.
          await is('right edge', at(870, 400), { side: 'right', level })
          await is('left edge', at(30, 400), { side: 'left', level })
          await is('bottom edge', at(450, 840), { side, level: 'above' })
          await is('top edge', at(450, 10), { side, level: 'below' })
          // Without the script, its height is limited to about half the screen.
          await is('too tall', at(450, 400, 1500), {
            side,
            level: 'below',
            scrolls: true,
          })
          await is('too tall, no room below', at(450, 800, 1500), {
            side,
            level: 'above',
            scrolls: true,
          })
        }
      })
    }
})

test.describe('R-17: on a scrolled page', () => {
  test.use({ viewport: { width: 1000, height: 900 } })

  /** Makes the page long, and scrolls it until the button's top is at `y`. */
  const scrollUntil = (page: Page, trigger: string, y: number) =>
    page.evaluate(
      ([trigger, y]) => {
        document.body.style.paddingBlock = '1000px'
        // Else Chromium and WebKit scroll the page as a menu focuses an item beside the header's
        // edge of the screen. That is another problem, which was there before (seen in 0.2.0).
        document.documentElement.style.scrollPadding = '0'
        const el = document.querySelector(trigger)!
        scrollBy({
          top: el.getBoundingClientRect().top - y,
          behavior: 'instant',
        })
      },
      [trigger, y] as const,
    )

  /** How much the panel's height differs from the larger room beside its button. */
  const unused = (page: Page, id: string) =>
    page.evaluate((id) => {
      const t = document
        .getElementById(`${id}-trigger`)!
        .getBoundingClientRect()
      const panel = document.getElementById(id)!.getBoundingClientRect()
      const height = document.documentElement.clientHeight
      return Math.max(t.top, height - t.bottom) - 8 - panel.height
    }, id)

  for (const part of ['ltr', 'rtl'] as const) {
    const start = part === 'ltr' ? 'left' : 'right'

    test(`too tall, it uses the larger room, also after more scrolling (${part} part)`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await load(page)
      await expect(
        page.getByRole('region', { name: 'React demo' }),
      ).toHaveAttribute('data-hydrated', '')
      for (const id of [
        'filter-popover',
        'actions-menu',
        'react-popover',
        'react-menu',
      ]) {
        const panel = page.locator(`#${id}`)
        await panel.evaluate((el, part) => {
          const trigger = document.getElementById(`${el.id}-trigger`)!
          trigger.parentElement!.dir = part
          // In the middle, so that it can line up with either edge.
          trigger.style.cssText +=
            '; position: relative; left: 0; width: 120px; box-sizing: border-box'
          const left = trigger.getBoundingClientRect().left
          trigger.style.left = `${450 - left}px`
          ;(el as HTMLElement).style.setProperty(
            '--sf-popover-max-height',
            '1200px',
          )
          const tall = document.createElement('div')
          // A menu is a flex column, which would shrink it.
          tall.style.cssText = 'height: 1500px; flex: none'
          el.append(tall)
        }, part)
        for (const placement of ['bottom-start', 'top-start'] as const)
          for (const [y, next] of [
            [100, 750],
            [750, 100],
            [380, 480],
          ] as const) {
            const what = `${id} ${placement}, button at ${y}`
            await panel.evaluate((el, placement) => {
              ;(el as HTMLElement).dataset.placement = placement
            }, placement)
            for (const top of [y, next]) {
              await scrollUntil(page, `#${id}-trigger`, top)
              if (top === y)
                await panel.evaluate((el) =>
                  document.getElementById(`${el.id}-trigger`)!.click(),
                )
              await expect
                .poll(() => placeOf(page, id), `${what}, then ${top}`)
                .toEqual({
                  side: start,
                  level: top < 430 ? 'below' : 'above',
                  whole: true,
                  scrolls: true,
                })
              await expect
                .poll(
                  async () => Math.abs(await unused(page, id)),
                  `${what}, then ${top}`,
                )
                .toBeLessThan(1.5)
            }
            await panel.evaluate((el) => (el as HTMLElement).hidePopover())
            await expect(panel).toHaveAttribute('data-state', 'closed')
          }
      }
    })

    test(`without the script, it is whole and beside its button (${part} part)`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await load(page)
      await page.evaluate(() => {
        document.body.style.paddingBlock = '1000px'
        scrollTo({ top: 700, behavior: 'instant' })
      })
      for (const placement of placements)
        for (const [y, height, level] of [
          [60, 1500, 'below'],
          [800, 1500, 'above'],
          [60, 80, 'below'],
          [800, 80, 'above'],
        ] as const) {
          const side = placement.endsWith('start') === (part === 'ltr')
          expect(
            await plain(page, { part, placement, x: 450, y, height }),
            `${placement}, ${y}, ${height}`,
          ).toMatchObject({
            side: side ? 'left' : 'right',
            level,
            whole: true,
            scrolls: height > 1000,
          })
        }
    })
  }

  for (const [name, path, field] of [
    ['DateField', '/date-field/', '.sf-date:has(> #american)'],
    ['TimeField', '/time-field/', '.sf-time:has(> #american)'],
  ] as const)
    for (const height of [720, 500, 360])
      test(`${name} is whole and beside its field, ${height}px high`, async ({
        page,
      }, info) => {
        test.skip(
          info.project.name.startsWith('mobile-'),
          'phones have a sheet',
        )
        await page.setViewportSize({ width: 1000, height })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto(path)
        const panel = page.locator(`${field} .sf-popover`)
        await expect(panel).toHaveAttribute('data-state', 'closed')
        for (const part of [0.1, 0.5, 0.8]) {
          await scrollUntil(page, field, Math.round(height * part))
          await page.locator(`${field} button`).first().dispatchEvent('click')
          await expect(panel).toHaveAttribute('data-state', 'open')
          await expect
            .poll(async () => {
              const f = await box(page.locator(field))
              const p = await box(panel)
              const gap = Math.max(p.y - f.y - f.height, f.y - p.y - p.height)
              const whole = p.y >= -1 && p.y + p.height <= height + 1
              return whole && Math.abs(gap - 4) < 1.5
                ? 'whole and beside'
                : `field at ${f.y}, panel ${p.y} to ${p.y + p.height}`
            })
            .toBe('whole and beside')
          await panel.evaluate((el) => (el as HTMLElement).hidePopover())
          await expect(panel).toHaveAttribute('data-state', 'closed')
        }
      })
})

test.describe('R-17: where it fits beside neither end of its button', () => {
  test.use({ viewport: { width: 360, height: 700 } })

  for (const part of ['ltr', 'rtl'] as const)
    test(`it is whole, in the middle of the screen (${part})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await load(page)
      for (const placement of placements) {
        const level = placement.startsWith('bottom') ? 'below' : 'above'
        for (const [what, y, height, wanted] of [
          ['room above and below', 330, 100, { level, scrolls: false }],
          ['bottom edge', 640, 100, { level: 'above', scrolls: false }],
          ['top edge', 10, 100, { level: 'below', scrolls: false }],
          ['too tall', 330, 1500, { level, scrolls: true }],
          [
            'too tall, no room below',
            620,
            1500,
            { level: 'above', scrolls: true },
          ],
        ] as const)
          expect(
            await plain(page, {
              part,
              placement,
              x: 130,
              y,
              height,
              width: 290,
            }),
            `${placement}: ${what}`,
          ).toMatchObject({ side: 'middle', whole: true, ...wanted })
      }
    })
})

test('R-18: an outside press closes it and leaves focus where it was pressed', async ({
  page,
}) => {
  await load(page)
  await recordChanges(page, '#filter-popover')
  const trigger = page.locator('#filter-popover-trigger')
  await trigger.click()
  const panel = page.locator('#filter-popover')
  await expect(panel).toHaveAttribute('data-state', 'open')
  await page.locator('#background-button').click()
  await expect(panel).toBeHidden()
  await expect(trigger).not.toBeFocused()
  await expect.poll(() => changes(page)).toEqual(['true', 'false outside'])
})

test('R-18: Escape closes it and gives focus back to the button, also in Safari', async ({
  page,
}) => {
  await load(page)
  await recordChanges(page, '#filter-popover')
  const trigger = page.locator('#filter-popover-trigger')
  await trigger.click()
  const panel = page.locator('#filter-popover')
  await expect(panel).toHaveAttribute('data-state', 'open')
  await page.locator('#filter-search').click()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect.poll(() => changes(page)).toEqual(['true', 'false escape'])
})

test('R-18: pressing the button again closes it, without reopening', async ({
  page,
}) => {
  await load(page)
  await recordChanges(page, '#filter-popover')
  const trigger = page.locator('#filter-popover-trigger')
  await trigger.click()
  const panel = page.locator('#filter-popover')
  await expect(panel).toHaveAttribute('data-state', 'open')
  await trigger.click()
  await expect(panel).toBeHidden()
  await page.waitForTimeout(100)
  await expect.poll(() => changes(page)).toEqual(['true', 'false toggle'])
})

test('R-19: the menu keyboard: open on the first item, arrows, Home, End, letters, Escape', async ({
  page,
}) => {
  await load(page)
  const trigger = page.locator('#actions-menu-trigger')
  const menu = page.locator('#actions-menu')
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(menu).toHaveAttribute('data-state', 'open')
  await expect.poll(() => focusedText(page)).toBe('Edit')
  await page.keyboard.press('ArrowDown')
  expect(await focusedText(page)).toBe('Duplicate')
  // Archive is disabled: skipped.
  await page.keyboard.press('ArrowDown')
  expect(await focusedText(page)).toBe('Open the Modal page')
  await page.keyboard.press('ArrowDown')
  expect(await focusedText(page)).toBe('Delete')
  await page.keyboard.press('ArrowDown')
  expect(await focusedText(page)).toBe('Edit')
  await page.keyboard.press('ArrowUp')
  expect(await focusedText(page)).toBe('Delete')
  await page.keyboard.press('Home')
  expect(await focusedText(page)).toBe('Edit')
  await page.keyboard.press('End')
  expect(await focusedText(page)).toBe('Delete')
  await page.keyboard.press('Home')
  await page.keyboard.press('d')
  expect(await focusedText(page)).toBe('Duplicate')
  await page.keyboard.press('d')
  expect(await focusedText(page)).toBe('Delete')
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(trigger).toBeFocused()

  await page.keyboard.press('ArrowUp')
  await expect(menu).toHaveAttribute('data-state', 'open')
  await expect.poll(() => focusedText(page)).toBe('Delete')
})

test('R-19: choosing an item closes the menu, reports it and gives focus back to the button', async ({
  page,
}) => {
  await load(page)
  await recordChanges(page, '#actions-menu')
  const trigger = page.locator('#actions-menu-trigger')
  const menu = page.locator('#actions-menu')
  await trigger.focus()
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => focusedText(page)).toBe('Edit')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(page.locator('#menu-log')).toHaveText('duplicate')
  await expect(trigger).toBeFocused()

  // A disabled item cannot be chosen, by click either.
  await trigger.click()
  await expectSettled(menu)
  // force: Playwright waits for an aria-disabled item to become enabled.
  await menu.getByRole('menuitem', { name: 'Archive' }).click({ force: true })
  await expect(menu).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#menu-log')).toHaveText('duplicate')
  await menu.getByRole('menuitem', { name: 'Delete' }).click()
  await expect(menu).toBeHidden()
  await expect(page.locator('#menu-log')).toHaveText('duplicate, delete')
  await expect
    .poll(() => changes(page))
    .toEqual(['true', 'false select', 'true', 'false select'])
})

test('R-19: Tab closes the menu and moves on', async ({ page }) => {
  await load(page)
  await recordChanges(page, '#actions-menu')
  const trigger = page.locator('#actions-menu-trigger')
  const menu = page.locator('#actions-menu')
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => focusedText(page)).toBe('Edit')
  await page.keyboard.press('Tab')
  await expect(menu).toBeHidden()
  const inMenu = await menu.evaluate((el) =>
    el.contains(document.activeElement),
  )
  expect(inMenu).toBe(false)
  await expect(trigger).not.toBeFocused()
  await expect.poll(() => changes(page)).toEqual(['true', 'false tab'])
})

test('R-18: a mouse click on the button closes an open menu, without reopening it', async ({
  page,
}) => {
  // With focus on an item, Chromium and Firefox focus the button on mousedown: the move of focus
  // to the menu's own button must not close it as "tab" before the click toggles (review of #13).
  await load(page)
  await recordChanges(page, '#actions-menu')
  const trigger = page.locator('#actions-menu-trigger')
  const menu = page.locator('#actions-menu')
  await trigger.focus()
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => focusedText(page)).toBe('Edit')
  await trigger.click()
  await expect(menu).toBeHidden()
  await page.waitForTimeout(100)
  await expect.poll(() => changes(page)).toEqual(['true', 'false toggle'])
})

test('R-19: a link item navigates', async ({ page }) => {
  await load(page)
  await page.locator('#actions-menu-trigger').click()
  const menu = page.locator('#actions-menu')
  await expectSettled(menu)
  const link = menu.getByRole('menuitem', { name: 'Open the Modal page' })
  // Settled, so Playwright does not retry the click, which would scroll the page (SUB-17).
  const scrollY = () => page.evaluate(() => window.scrollY)
  const before = await scrollY()
  await link.click({ trial: true })
  expect(await scrollY()).toBe(before)
  await link.click()
  await expect(page).toHaveURL(/\/modal\/$/)
})

test('R-20: aria-expanded follows the panel, and data-state passes through closing', async ({
  page,
}) => {
  await load(page)
  const trigger = page.locator('#filter-popover-trigger')
  const panel = page.locator('#filter-popover')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await panel.evaluate((el) => {
    const w = window as unknown as { states: string[] }
    w.states = []
    new MutationObserver(() => w.states.push(el.dataset.state ?? '')).observe(
      el,
      { attributeFilter: ['data-state'] },
    )
  })
  await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(panel).toHaveAttribute('data-state', 'closed')
  expect(
    await page.evaluate(
      () => (window as unknown as { states: string[] }).states,
    ),
  ).toEqual(['open', 'closing', 'closed'])
})

test('R-20: the state, aria-expanded and the event change at the moment it closes', async ({
  page,
}) => {
  // The browser's toggle event is queued and can come late; until it did, the core still said
  // open, and a quick ↑ after Escape focused an item of the hidden menu (SUB-15).
  await load(page)
  await page.locator('#actions-menu-trigger').click()
  const menu = page.locator('#actions-menu')
  await expect(menu).toHaveAttribute('data-state', 'open')
  const right = await menu.evaluate((el) => {
    const trigger = document.getElementById('actions-menu-trigger')!
    const seen: string[] = []
    el.addEventListener('sf:open-change', (e) =>
      seen.push(String((e as CustomEvent).detail.open)),
    )
    ;(el as HTMLElement).hidePopover()
    // Same task, before any queued event could run.
    return {
      state: el.dataset.state,
      expanded: trigger.getAttribute('aria-expanded'),
      seen,
    }
  })
  expect(right).toEqual({
    state: 'closing',
    expanded: 'false',
    seen: ['false'],
  })
})

for (const [name, path, trigger, panel] of [
  ['Popover', '/popover/', '#filter-popover-trigger', '#filter-popover'],
  ['Menu', '/popover/', '#actions-menu-trigger', '#actions-menu'],
  [
    'DateField',
    '/date-field/',
    '.sf-date:has(> #american) .sf-date__button',
    '.sf-date:has(> #american) .sf-date__popover',
  ],
  [
    'TimeField',
    '/time-field/',
    '.sf-time:has(> #american) .sf-time__button',
    '.sf-time:has(> #american) .sf-time__popover',
  ],
] as const)
  test(`R-20: ${name} plays its opening once, and does not vanish after it`, async ({
    page,
  }, info) => {
    test.skip(
      name.endsWith('Field') && info.project.name.startsWith('mobile-'),
      'phones have a sheet',
    )
    await page.goto(path)
    await expect(page.locator(panel)).toHaveAttribute('data-state', 'closed')
    // In the page: WebKit started it again only some time after its end (SUB-36).
    const seen = await page.evaluate(
      async ([trigger, panel]) => {
        const el = document.querySelector<HTMLElement>(panel)!
        let starts = 0
        let ended = 0
        let lowest = 1
        for (const type of ['transitionrun', 'animationstart'])
          el.addEventListener(type, (event) => {
            const name = (event as TransitionEvent).propertyName
            if (event.target === el && (!name || name === 'opacity')) starts++
          })
        for (const type of ['transitionend', 'animationend'])
          el.addEventListener(type, (event) => {
            const name = (event as TransitionEvent).propertyName
            if (event.target === el && (!name || name === 'opacity'))
              ended ||= performance.now()
          })
        const button = document.querySelector<HTMLElement>(trigger)!
        button.scrollIntoView({ block: 'center' })
        button.click()
        const begun = performance.now()
        while (
          ended
            ? performance.now() - ended < 800
            : performance.now() - begun < 5000
        ) {
          await new Promise((done) => setTimeout(done, 5))
          if (ended)
            lowest = Math.min(lowest, Number(getComputedStyle(el).opacity))
        }
        return { starts, ended: ended > 0, lowest }
      },
      [trigger, panel] as const,
    )
    // Firefox (159) still reports the opacity of its first frame after the opening, when a panel
    // opens in a fallback place. The picture shows what is really on the screen.
    const firefox = info.project.name === 'firefox'
    expect(seen).toEqual({
      starts: 1,
      ended: true,
      lowest: firefox ? expect.any(Number) : 1,
    })
    if (firefox) {
      const clip = await box(page.locator(panel))
      const shown = await page.screenshot({ clip })
      await page
        .locator(panel)
        .evaluate((el) => (el as HTMLElement).hidePopover())
      await expect(page.locator(panel)).toBeHidden()
      expect(shown.equals(await page.screenshot({ clip }))).toBe(false)
    }
  })

test('R-20: closing still fades', async ({ page }, info) => {
  test.skip(
    info.project.name.includes('webkit') || info.project.name === 'firefox',
    'WebKit and Firefox show no closing fade for an anchored popover, also before SUB-36',
  )
  await load(page)
  const panel = page.locator('#filter-popover')
  await page.locator('#filter-popover-trigger').click()
  await expectSettled(panel)
  const fading = await panel.evaluate((el) => {
    ;(el as HTMLElement).hidePopover()
    return el
      .getAnimations()
      .map((a) => (a as CSSTransition).transitionProperty)
      .sort()
  })
  expect(fading).toEqual(expect.arrayContaining(['opacity', 'transform']))
  await expect(panel).toHaveAttribute('data-state', 'closed')
  await expect(panel).toBeHidden()
})

test('R-20: under reduced motion there is no transition or animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  await page.locator('#filter-popover-trigger').click()
  const duration = await page
    .locator('#filter-popover')
    .evaluate((el) => getComputedStyle(el).transitionDuration)
  expect(duration.split(',').every((d) => parseFloat(d) === 0)).toBe(true)
  await expect(page.locator('#filter-popover')).toHaveCSS(
    'animation-name',
    'none',
  )
})

test('R-20: React reports each user change once, and menu choices', async ({
  page,
}) => {
  await load(page)
  const trigger = page.locator('#react-popover-trigger')
  await trigger.click()
  await expect(page.locator('#react-popover')).toHaveAttribute(
    'data-state',
    'open',
  )
  // `load` does not wait for React: the Astro script can set the core up first. React reports the
  // opening once it has hydrated, also if it came earlier (early-open.spec.ts).
  await expect(page.locator('#react-popover-log')).toHaveText('true')
  await page.keyboard.press('Escape')
  await expect(page.locator('#react-popover-log')).toHaveText(
    'true, false escape',
  )

  const menuTrigger = page.locator('#react-menu-trigger')
  const menu = page.locator('#react-menu')
  await menuTrigger.click()
  await expectSettled(menu)
  await menu.getByRole('menuitem', { name: 'Locked' }).click({ force: true })
  await expect(menu).toHaveAttribute('data-state', 'open')
  await menu.getByRole('menuitem', { name: 'Move', exact: true }).click()
  await expect(menu).toBeHidden()
  await expect(page.locator('#react-menu-log')).toHaveText('Move')
})
