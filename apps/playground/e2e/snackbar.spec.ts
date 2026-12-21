import { expect, test, type Page } from '@playwright/test'

// Snackbar: requirements R-22 to R-27 in docs/SPEC.md.

const snackbar = (page: Page) => page.locator('.sf-snackbar[data-state="open"]')

async function load(page: Page, path = '/snackbar/') {
  await page.goto(path)
  // The demo's script is loaded once the modal has its behaviour.
  await page.waitForFunction(
    () => !!document.querySelector('#snackbar-modal[data-state]'),
  )
}

test('R-22: it shows above a fixed bottom bar and the page, at the bottom centre', async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-done').click()
  const t = snackbar(page)
  await expect(t).toBeVisible()
  const r = await t.evaluate((el) => {
    const b = el.getBoundingClientRect()
    const bar = document.querySelector('.fixed-bar')!.getBoundingClientRect()
    const hit = document.elementFromPoint(b.left + 8, b.top + b.height / 2)
    return {
      aboveBar: b.bottom <= bar.top + 1,
      onTop: !!hit && el.contains(hit),
      // Against the page width without a classic scrollbar (Chromium on Linux shows one).
      centred:
        Math.abs(
          b.left + b.width / 2 - document.documentElement.clientWidth / 2,
        ) < 2,
      topLayer: el.matches(':popover-open'),
    }
  })
  expect(r).toEqual({
    aboveBar: true,
    onTop: true,
    centred: true,
    topLayer: true,
  })
})

test('R-23: inside an open modal its action can be pressed, and it moves back when the modal closes', async ({
  page,
}) => {
  await load(page)
  await page.locator('#open-snackbar-modal').click()
  const modal = page.locator('#snackbar-modal')
  await expect(modal).toHaveAttribute('data-state', 'open')
  await page.locator('#snackbar-in-modal').click()
  const t = snackbar(page)
  await expect(t).toBeVisible()
  expect(await t.evaluate((el) => el.parentElement?.id)).toBe('snackbar-modal')
  await t.locator('.sf-snackbar__action').click()
  await expect(page.locator('#undo-log')).toHaveText('1')

  // Focus may be on the action now (Escape would close the snackbar, R-26): close the modal itself.
  await modal.locator('.sf-dialog__close').click()
  await expect(modal).toHaveAttribute('data-state', 'closed')
  await expect(t).toBeVisible()
  expect(await t.evaluate((el) => el.parentElement === document.body)).toBe(
    true,
  )
})

test('R-23: it leaves a closing modal at once, so it never vanishes with it', async ({
  page,
}) => {
  await load(page)
  await page.locator('#open-snackbar-modal').click()
  await expect(page.locator('#snackbar-modal')).toHaveAttribute(
    'data-state',
    'open',
  )
  await page.locator('#snackbar-in-modal').click()
  await expect(snackbar(page)).toBeVisible()
  // Checked as soon as the modal says it closes (right after its sf:open-change), whether it
  // then takes a transition or not: the snackbar must already be out of it and shown.
  const during = await page.evaluate(
    () =>
      new Promise<{ inBody: boolean; shown: boolean }>((resolve) => {
        const modal = document.getElementById('snackbar-modal')!
        modal.addEventListener(
          'sf:open-change',
          () =>
            queueMicrotask(() =>
              queueMicrotask(() => {
                const t = document.querySelector<HTMLElement>('.sf-snackbar')!
                resolve({
                  inBody: t.parentElement === document.body,
                  shown: t.matches(':popover-open'),
                })
              }),
            ),
          { once: true },
        )
        modal.querySelector<HTMLButtonElement>('.sf-dialog__close')!.click()
      }),
  )
  expect(during).toEqual({ inBody: true, shown: true })
})

test('R-23: a snackbar already shown moves into a modal that opens after it', async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-undo').click()
  const t = snackbar(page)
  await expect(t).toBeVisible()
  await page.locator('#open-snackbar-modal').click()
  await expect(page.locator('#snackbar-modal')).toHaveAttribute(
    'data-state',
    'open',
  )
  await expect
    .poll(() => t.evaluate((el) => el.parentElement?.id))
    .toBe('snackbar-modal')
  await t.locator('.sf-snackbar__action').click()
  await expect(page.locator('#undo-log')).toHaveText('1')
})

test('R-24: announced with the right role, the words just after, and focus never moved', async ({
  page,
}) => {
  await load(page)
  const button = page.locator('#snackbar-done')
  await button.focus()
  const early = await page.evaluate(() => {
    document.getElementById('snackbar-done')!.click()
    const el = document.querySelector<HTMLElement>('.sf-snackbar')!
    return {
      role: el.getAttribute('role'),
      announced: el.querySelector('.sf-snackbar__announce')!.textContent,
      heardTwice:
        el
          .querySelector('.sf-snackbar__message')!
          .getAttribute('aria-hidden') !== 'true',
    }
  })
  // The words are seen at once but heard only from the copy, filled in just after.
  expect(early).toEqual({ role: 'status', announced: '', heardTwice: false })
  await expect(snackbar(page).locator('.sf-snackbar__message')).toBeVisible()
  await expect(snackbar(page).locator('.sf-snackbar__announce')).toHaveText(
    'Changes saved',
  )
  await expect(button).toBeFocused()

  await page.locator('#snackbar-problem').click()
  await expect(snackbar(page)).toHaveAttribute('role', 'alert')
})

test('R-24: words changed in place are announced once more, and the same words are not', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[aria-label="React demo"]')).toBeVisible()
  // React has hydrated: the button reaches it.
  await expect
    .poll(async () => {
      await page.locator('#react-snackbar-cart').click()
      return snackbar(page).count()
    })
    .toBe(1)
  const copy = snackbar(page).locator('.sf-snackbar__announce')
  await expect(copy).toHaveText('Carrot: removed from the cart.')
  // Count every change of the copy from here.
  await copy.evaluate((el) => {
    const w = window as unknown as { heard: string[] }
    w.heard = []
    new MutationObserver(() => w.heard.push(el.textContent ?? '')).observe(el, {
      childList: true,
      characterData: true,
      subtree: true,
    })
  })
  await snackbar(page).getByRole('button', { name: 'Undo' }).click()
  await expect(snackbar(page).locator('.sf-snackbar__message')).toHaveText(
    'Back in the cart.',
  )
  await expect(copy).toHaveText('Back in the cart.')
  await page.locator('#react-snackbar-render').click()
  await page.locator('#react-snackbar-render').click()
  await page.waitForTimeout(200)
  expect(
    await page.evaluate(() => (window as unknown as { heard: string[] }).heard),
  ).toEqual(['Back in the cart.'])
})

test('R-24: plain script: changing the message changes what is heard', async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-done').click()
  const copy = snackbar(page).locator('.sf-snackbar__announce')
  await expect(copy).toHaveText('Changes saved')
  await snackbar(page)
    .locator('.sf-snackbar__message')
    .evaluate((el) => (el.textContent = 'Changes saved twice'))
  await expect(copy).toHaveText('Changes saved twice')
})

test('R-24: it appears at its final size: the words do not arrive after the box', async ({
  page,
}) => {
  await load(page)
  // Width and height in the frame it is shown, and again once the announcement has gone out.
  const sizes = await page.evaluate(
    () =>
      new Promise<{ first: number[]; later: number[] }>((resolve) => {
        document.getElementById('snackbar-done')!.click()
        const t = document.querySelector<HTMLElement>('.sf-snackbar')!
        const size = () => {
          const r = t.getBoundingClientRect()
          return [Math.round(r.width), Math.round(r.height)]
        }
        const first = size()
        setTimeout(() => resolve({ first, later: size() }), 400)
      }),
  )
  expect(sizes.first).toEqual(sizes.later)
})

test('R-25: it closes after its time, but not while hovered', async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-short').click()
  const t = snackbar(page)
  await expect(t).toBeVisible()
  await t.hover()
  await page.waitForTimeout(2600)
  await expect(t).toBeVisible()
  await page.mouse.move(5, 5)
  await expect(page.locator('#snackbar-log')).toHaveText('timeout', {
    timeout: 3000,
  })
  await expect(page.locator('.sf-snackbar')).toHaveCount(0)
})

test('R-25: a pause keeps the time left instead of starting over', async ({
  page,
}) => {
  await load(page)
  // Timed inside the page, so the test runner's delays do not count. A 2 s snackbar: 1.5 s pass,
  // a 1 s pause, then about 0.5 s are left; the old code started 2 s over.
  const afterPause = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        document.getElementById('snackbar-short')!.click()
        const t = document.querySelector<HTMLElement>('.sf-snackbar')!
        setTimeout(() => {
          t.dispatchEvent(new PointerEvent('pointerenter'))
          setTimeout(() => {
            const left = Date.now()
            t.addEventListener('sf:snackbar-close', () =>
              resolve(Date.now() - left),
            )
            t.dispatchEvent(new PointerEvent('pointerleave'))
          }, 1000)
        }, 1500)
      }),
  )
  expect(afterPause).toBeLessThan(1500)
})

test('R-25: a problem stays until closed', async ({ page }) => {
  await load(page)
  await page.locator('#snackbar-problem').click()
  const t = snackbar(page)
  await expect(t).toBeVisible()
  await page.waitForTimeout(7000)
  await expect(t).toBeVisible()
  await t.locator('.sf-snackbar__close').click()
  await expect(page.locator('#snackbar-log')).toHaveText('button')
})

test('R-26: Escape in the snackbar closes it, not the modal around it, and focus goes back', async ({
  page,
}) => {
  await load(page)
  await page.locator('#open-snackbar-modal').click()
  const modal = page.locator('#snackbar-modal')
  await expect(modal).toHaveAttribute('data-state', 'open')
  const opener = page.locator('#snackbar-in-modal')
  await opener.click()
  const t = snackbar(page)
  await expect(t).toBeVisible()
  await opener.focus()
  await t.locator('.sf-snackbar__action').focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('#snackbar-log')).toHaveText('escape')
  await expect(modal).toHaveAttribute('data-state', 'open')
  await expect(opener).toBeFocused()
})

test('R-27: a new snackbar replaces the current one', async ({ page }) => {
  await load(page)
  await page.locator('#snackbar-done').click()
  await expect(snackbar(page)).toHaveText(/Changes saved/)
  // The replaced one leaves at once: never two in the page (no overlapping fade).
  const count = await page.evaluate(() => {
    document.getElementById('snackbar-info')!.click()
    return document.querySelectorAll('.sf-snackbar').length
  })
  expect(count).toBe(1)
  await expect(snackbar(page)).toHaveCount(1)
  await expect(snackbar(page)).toHaveText(/Already being collected/)
  await expect(page.locator('#snackbar-log')).toHaveText('replaced')
})

test('R-27: under reduced motion there is no transition', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  await page.locator('#snackbar-done').click()
  const duration = await snackbar(page).evaluate(
    (el) => getComputedStyle(el).transitionDuration,
  )
  expect(duration.split(',').every((d) => parseFloat(d) === 0)).toBe(true)
})

test('R-25: with timeout Infinity a done snackbar stays until closed, still a status (plain script)', async ({
  page,
}) => {
  await page.clock.install()
  await load(page)
  await page.locator('#snackbar-stays').click()
  await expect(snackbar(page)).toHaveText(/Close this when you are ready/)
  await expect(snackbar(page)).toHaveAttribute('role', 'status')
  // Ten minutes on: still there. `setTimeout` alone would have taken Infinity for 0.
  await page.clock.fastForward('10:00')
  await expect(snackbar(page)).toHaveCount(1)
  // Escape in it closes it, as for any snackbar.
  await snackbar(page).locator('.sf-snackbar__close').focus()
  await page.keyboard.press('Escape')
  await expect(snackbar(page)).toHaveCount(0)
})

test('R-25: React timeout={Infinity} stays until closed', async ({ page }) => {
  await page.clock.install()
  await load(page)
  await expect
    .poll(async () => {
      await page.locator('#react-snackbar-stays').click()
      return snackbar(page).count()
    })
    .toBe(1)
  await expect(snackbar(page)).toHaveAttribute('role', 'status')
  await page.clock.fastForward('10:00')
  await expect(snackbar(page)).toHaveText(/Saved from React. Close this/)
  await snackbar(page).locator('.sf-snackbar__close').click()
  await expect(snackbar(page)).toHaveCount(0)
})

test('R-25: Astro timeout={Infinity}, rendered on the server, stays until closed', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/snackbar/stays/')
  const t = page.locator('#stays-snackbar')
  await expect(t).toHaveAttribute('data-state', 'open')
  await expect(t).toHaveAttribute('data-timeout', 'Infinity')
  await page.clock.fastForward('10:00')
  await expect(t).toHaveAttribute('data-state', 'open')
  await t.locator('.sf-snackbar__close').click()
  await expect(page.locator('.sf-snackbar')).toHaveCount(0)
})

test("R-26: an action with then: 'stay' goes after a click, and focus is on the close button", async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-undo-stays').click()
  const action = snackbar(page).locator('.sf-snackbar__action')
  await expect(action).toBeVisible()
  // A click where it is, as a pointer would.
  const box = (await action.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(action).toHaveCount(0)
  await expect(snackbar(page)).toHaveCount(1)
  await expect(snackbar(page).locator('.sf-snackbar__close')).toBeFocused()
  await expect(snackbar(page).locator('.sf-snackbar__message')).toHaveText(
    'Project restored.',
  )
  // Heard too (R-24, SUB-44).
  await expect(snackbar(page).locator('.sf-snackbar__announce')).toHaveText(
    'Project restored.',
  )
})

test("R-26: an action with then: 'stay', by keyboard, leaves focus in the snackbar", async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-undo-stays').click()
  await snackbar(page).locator('.sf-snackbar__action').focus()
  await page.keyboard.press('Enter')
  await expect(snackbar(page).locator('.sf-snackbar__action')).toHaveCount(0)
  await expect(snackbar(page).locator('.sf-snackbar__close')).toBeFocused()
  // Escape still closes it from there.
  await page.keyboard.press('Escape')
  await expect(snackbar(page)).toHaveCount(0)
})

test("R-26: an action with then: 'close' closes it with reason action, and focus goes back", async ({
  page,
}) => {
  await load(page)
  const opener = page.locator('#snackbar-undo-closes')
  await opener.click()
  await expect(snackbar(page)).toBeVisible()
  // From the keyboard, as in the test above: WebKit does not focus a clicked button.
  await opener.focus()
  await snackbar(page).locator('.sf-snackbar__action').focus()
  await page.keyboard.press('Enter')
  await expect(snackbar(page)).toHaveCount(0)
  await expect(page.locator('#snackbar-log')).toHaveText('action')
  await expect(opener).toBeFocused()
})

test("R-26: React action with then: 'stay' (an undo in the cart)", async ({
  page,
}) => {
  await load(page)
  await expect
    .poll(async () => {
      await page.locator('#react-snackbar-cart').click()
      return snackbar(page).count()
    })
    .toBe(1)
  await snackbar(page).getByRole('button', { name: 'Undo' }).focus()
  await page.keyboard.press('Enter')
  await expect(
    snackbar(page).getByRole('button', { name: 'Undo' }),
  ).toHaveCount(0)
  await expect(snackbar(page).locator('.sf-snackbar__close')).toBeFocused()
  await expect(snackbar(page).locator('.sf-snackbar__message')).toHaveText(
    'Back in the cart.',
  )
})

test('a server-rendered snackbar is shown with its behaviour', async ({
  page,
}) => {
  await page.goto('/snackbar/sent/')
  const t = page.locator('#sent-snackbar')
  await expect(t).toHaveAttribute('data-state', 'open')
  expect(await t.evaluate((el) => el.matches(':popover-open'))).toBe(true)
  await expect(t.locator('.sf-snackbar__close')).toBeVisible()
  await t.locator('.sf-snackbar__close').click()
  await expect(page.locator('.sf-snackbar')).toHaveCount(0)
})

test('React: onClose reports the user and the timeout, not its own unmount', async ({
  page,
}) => {
  await load(page)
  await page.locator('#react-snackbar').click()
  await expect(snackbar(page)).toHaveText(/Saved from React/)
  // A new key replaces it from React: no onClose for the old one.
  await page.locator('#react-snackbar-again').click()
  await expect(snackbar(page)).toHaveText(/Saved again/)
  await expect(snackbar(page)).toHaveCount(1)
  await snackbar(page).locator('.sf-snackbar__close').click()
  await expect(page.locator('#react-snackbar-log')).toHaveText('button')
  await page.locator('#react-snackbar').click()
  await expect(page.locator('#react-snackbar-log')).toHaveText(
    'button, timeout',
    {
      timeout: 4000,
    },
  )
})

/**
 * Every snackbar on the page, noted every few milliseconds until none is left. By a timer, not by
 * frames, which headless WebKit may not draw. The fade is longer, so it is seen many times.
 */
const watch = async (page: Page) => {
  // Closed before it has begun to appear, it has nothing to fade and goes at once.
  await expect(snackbar(page)).toHaveCSS('opacity', '1')
  return page.evaluate(() => {
    document.documentElement.style.setProperty('--sf-duration-exit', '300ms')
    type Seen = {
      count: number
      state: string | undefined
      words: string | null
      width: number
      inert: boolean
    }
    const seen: Seen[] = []
    const look = () => {
      const all = document.querySelectorAll<HTMLElement>('.sf-snackbar')
      const message = all[0]?.querySelector('.sf-snackbar__message')
      if (all[0])
        seen.push({
          count: all.length,
          state: all[0].dataset.state,
          words: message?.textContent ?? null,
          width: all[0].offsetWidth,
          inert: !!message?.hasAttribute('inert'),
        })
    }
    look()
    const timer = setInterval(look, 10)
    Object.assign(window, {
      stopWatching: () => {
        clearInterval(timer)
        return seen
      },
    })
    return seen[0]!
  })
}

const watched = (page: Page) =>
  page.evaluate(() =>
    (
      window as unknown as {
        stopWatching: () => {
          count: number
          state: string | undefined
          words: string | null
          width: number
          inert: boolean
        }[]
      }
    ).stopWatching(),
  )

for (const [how, close] of [
  [
    'its button',
    (page: Page) => snackbar(page).locator('.sf-snackbar__close').click(),
  ],
  [
    'Escape',
    async (page: Page) => {
      await snackbar(page).locator('.sf-snackbar__close').focus()
      await page.keyboard.press('Escape')
    },
  ],
  ['the timeout', async () => {}],
  [
    'React, which stops rendering it',
    (page: Page) =>
      page
        .locator('#react-snackbar-hide')
        .evaluate((el: HTMLElement) => el.click()),
  ],
] as const)
  test(`R-200: React: the words and the width stay while it fades, closed by ${how}`, async ({
    page,
  }) => {
    await load(page)
    await expect
      .poll(async () => {
        await page.locator('#react-snackbar').click()
        return snackbar(page).count()
      })
      .toBe(1)
    const open = await watch(page)
    expect(open.words).toBe('Saved from React')
    await close(page)
    await expect(page.locator('.sf-snackbar')).toHaveCount(0)
    const closing = (await watched(page)).filter((s) => s.state === 'closing')
    expect(closing.length).toBeGreaterThan(2)
    for (const at of closing) {
      expect(at.words).toBe(open.words)
      expect(at.width).toBe(open.width)
      expect(at.inert).toBe(true)
    }
  })

test('R-200: a problem keeps its words while it fades, in an inert copy that the alert does not read again', async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-problem').click()
  const open = await watch(page)
  expect(open.words).not.toBe('')
  await snackbar(page).locator('.sf-snackbar__close').click()
  await expect(page.locator('.sf-snackbar')).toHaveCount(0)
  const closing = (await watched(page)).filter((s) => s.state === 'closing')
  expect(closing.length).toBeGreaterThan(2)
  for (const at of closing)
    expect(at).toMatchObject({
      words: open.words,
      width: open.width,
      inert: true,
    })
})

test('R-27: a new snackbar removes one that still fades, also for a new key in React', async ({
  page,
}) => {
  await load(page)
  await expect
    .poll(async () => {
      await page.locator('#react-snackbar').click()
      return snackbar(page).count()
    })
    .toBe(1)
  await watch(page)
  const again = () =>
    page
      .locator('#react-snackbar-again')
      .evaluate((el: HTMLElement) => el.click())
  await again()
  await expect(snackbar(page)).toHaveText(/Saved again/)
  // Closed by the user, and the next one comes at once.
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('.sf-snackbar__close')!.click()
    document.getElementById('snackbar-info')!.click()
  })
  await expect(snackbar(page)).toHaveText(/Already being collected/)
  expect(Math.max(...(await watched(page)).map((s) => s.count))).toBe(1)
})
