import { expect, test, type Page } from '@playwright/test'

// A component opened before React hydrates (SUB-21): R-04, R-19 and R-20 in docs/SPEC.md. Popovers
// and menus are opened in two ways: with the core's script already there, as on a page with Astro
// popovers, and by the browser alone, as in a React-only app (apps/next-fixture covers that too).

type Mode = 'core first' | 'browser alone'
const MODES: Mode[] = ['core first', 'browser alone']

/** Opens the page with the demo's React code held back; returns what lets it load. */
async function holdReact(page: Page, mode: Mode = 'core first') {
  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  await page.route(/ReactEarlyDemo.*\.js/, async (route) => {
    await gate
    await route.continue()
  })
  await page.goto(
    mode === 'core first' ? '/react/early/' : '/react/early/?native',
    { waitUntil: 'commit' },
  )
  // The core has picked up the dialogs, and the popovers unless the browser is alone.
  const state = (id: string) => page.locator(`#${id}`)
  await expect(state('early-nav')).toHaveAttribute('data-state', 'closed')
  if (mode === 'core first')
    await expect(state('early-menu')).toHaveAttribute('data-state', 'closed')
  else await expect(state('early-menu')).not.toHaveAttribute('data-state')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(1)
  return async () => {
    release()
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
    // React has created every behaviour, and its effects have run.
    await expect(state('early-menu')).toHaveAttribute('data-state')
    await page.waitForTimeout(300)
  }
}

/** Presses a button in the page itself: a Playwright click can wait for the held-back script. */
const press = (page: Page, id: string) =>
  page.locator(`#${id}-trigger`).evaluate((button: HTMLButtonElement) => {
    button.focus()
    button.click()
  })

const log = (page: Page, id: string) => page.locator(`#${id}-log`)

const cases: { id: string; name: string; mode: Mode }[] = [
  ...MODES.flatMap((mode) => [
    { id: 'early-popover', name: 'R-20: a popover', mode },
    { id: 'early-controlled', name: 'R-20: a controlled popover', mode },
    // Its parent keeps passing open=false: it stays open all the same.
    { id: 'early-held', name: 'R-20: a popover held closed', mode },
  ]),
  { id: 'early-sidepanel', name: 'R-04: a sidepanel', mode: 'core first' },
  { id: 'early-modal', name: 'R-04: a controlled modal', mode: 'core first' },
  { id: 'early-nav', name: 'R-04: a mobile nav', mode: 'core first' },
]

for (const { id, name, mode } of cases) {
  test(`${name} opened before React stays open and is reported, like its close (${mode})`, async ({
    page,
  }) => {
    const hydrate = await holdReact(page, mode)
    const panel = page.locator(`#${id}`)
    await press(page, id)
    await expect(panel).toBeVisible()
    await hydrate()
    await expect(log(page, id)).toHaveText('true')
    await expect(panel).toHaveAttribute('data-state', 'open')

    await page.keyboard.press('Escape')
    await expect(panel).toHaveAttribute('data-state', 'closed')
    await expect(log(page, id)).toHaveText('true, false escape')

    // In step again: the next change is reported too.
    await press(page, id)
    await expect(panel).toHaveAttribute('data-state', 'open')
    await expect(log(page, id)).toHaveText('true, false escape, true')
  })
}

for (const { id, name, mode } of cases.filter(({ id }) =>
  ['early-controlled', 'early-modal'].includes(id),
)) {
  test(`${name} opened before React can be closed from state (${mode})`, async ({
    page,
  }) => {
    const hydrate = await holdReact(page, mode)
    const panel = page.locator(`#${id}`)
    await press(page, id)
    await expect(panel).toBeVisible()
    await hydrate()
    await page
      .locator(`#${id}-close`)
      .evaluate((button: HTMLButtonElement) => button.click())
    await expect(panel).toHaveAttribute('data-state', 'closed')
    // The close came from state, so only the opening was reported.
    await expect(log(page, id)).toHaveText('true')
  })
}

for (const { id, name, mode } of cases.filter(({ id }) =>
  ['early-popover', 'early-sidepanel'].includes(id),
)) {
  test(`${name} opened and closed before React is not reported (${mode})`, async ({
    page,
  }) => {
    const hydrate = await holdReact(page, mode)
    const panel = page.locator(`#${id}`)
    await press(page, id)
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await hydrate()
    await expect(log(page, id)).toHaveText('none')
    await expect(panel).toHaveAttribute('data-state', 'closed')
  })
}

for (const mode of MODES) {
  test(`R-19: a menu opened before React has focus on its first item (${mode})`, async ({
    page,
  }) => {
    const hydrate = await holdReact(page, mode)
    await press(page, 'early-menu')
    await expect(page.locator('#early-menu')).toBeVisible()
    const first = page.getByRole('menuitem', { name: 'Edit' })
    if (mode === 'core first') await expect(first).toBeFocused()
    else await expect(page.locator('#early-menu-trigger')).toBeFocused()
    await hydrate()
    await expect(first).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused()
  })
}

test('R-19: a menu opened before React does not take focus from where the user moved it', async ({
  page,
}) => {
  const hydrate = await holdReact(page, 'browser alone')
  await press(page, 'early-menu')
  await expect(page.locator('#early-menu')).toBeVisible()
  const elsewhere = page.locator('#early-sidepanel-trigger')
  await elsewhere.focus()
  await hydrate()
  await expect(elsewhere).toBeFocused()
})

test('R-127: a sidepanel with keepMounted={false} opened before React gets its contents when React hydrates', async ({
  page,
}) => {
  const hydrate = await holdReact(page)
  const panel = page.locator('#early-lazy')
  await press(page, 'early-lazy')
  await expect(panel).toBeVisible()
  await expect(page.locator('#early-lazy-text')).toHaveCount(0)
  await hydrate()
  await expect(panel).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#early-lazy-text')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#early-lazy-text')).toHaveCount(0)
})
