import { expect, test, type Locator, type Page } from '@playwright/test'

// SUB-7: the mobile nav as a top sheet (R-86 to R-88) and its submenus (R-89), on a page with a bar
// of its own (`/mobile-nav/top/`). A phone-sized window on every project.
test.use({ viewport: { width: 390, height: 800 } })

const nav = '#top-nav'
const FIXED_TOP = 56 // --sf-fixed-top: 3.5rem on that page

async function load(page: Page) {
  await page.goto('/mobile-nav/top/')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('dialog[data-sf-dialog]')].every((d) =>
      d.hasAttribute('data-state'),
    ),
  )
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
}

/** Waits until its opening or closing transition has ended. */
const settled = (dialog: Locator) =>
  expect
    .poll(() =>
      dialog.evaluate((el) =>
        el.getAnimations().every((a) => a.playState === 'finished'),
      ),
    )
    .toBe(true)

async function open(page: Page, trigger = '#open-top', selector = nav) {
  await page.locator(trigger).click()
  const dialog = page.locator(selector)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await settled(dialog)
  return dialog
}

/** Where the bar ends now. */
const barBottom = (page: Page, bar = '#top-bar') =>
  page.locator(bar).evaluate((el) => el.getBoundingClientRect().bottom)

/** Records every sf:open-change of the menu in `window.changes`. */
async function recordChanges(page: Page) {
  await page.locator(nav).evaluate((el) => {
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

test('R-86: the top sheet starts where the bar ends and fills the screen below it', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const box = (await dialog.boundingBox())!
  expect(Math.abs(box.y - (await barBottom(page)))).toBeLessThan(1)
  expect(box.x).toBe(0)
  // The page's width: a classic scrollbar keeps its track while the menu is open (R-02).
  expect(Math.round(box.width)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
  expect(Math.round(box.y + box.height)).toBe(800)
})

test('R-86: with the bar partly scrolled away, it starts where the bar ends now', async ({
  page,
}) => {
  await load(page)
  // A bar that scrolls with the page, scrolled 20px out of view.
  await page
    .locator('#top-bar')
    .evaluate((el) => (el.style.position = 'static'))
  await page.evaluate(() => scrollTo(0, 20))
  await page.waitForFunction(() => scrollY === 20)
  // A click by script: a real press or Enter would scroll the toggle out from under the scroll
  // padding first (Firefox does for Enter). It stays the opener: it has focus.
  await page.locator('#open-top').evaluate((el) => {
    ;(el as HTMLElement).focus({ preventScroll: true })
    ;(el as HTMLElement).click()
  })
  const dialog = page.locator(nav)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await settled(dialog)
  const bottom = await barBottom(page)
  expect(bottom).toBeLessThan(FIXED_TOP - 10)
  expect(Math.abs((await dialog.boundingBox())!.y - bottom)).toBeLessThan(1)
})

test('R-86: opened from outside a header, it starts at --sf-mobile-nav-top', async ({
  page,
}) => {
  await load(page)
  let dialog = await open(page, '#open-top-outside')
  expect(Math.round((await dialog.boundingBox())!.y)).toBe(FIXED_TOP)

  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await page.evaluate(() =>
    document.documentElement.style.setProperty('--sf-mobile-nav-top', '100px'),
  )
  dialog = await open(page, '#open-top-outside')
  expect(Math.round((await dialog.boundingBox())!.y)).toBe(100)
})

test('R-87: the bar stays in view, and a press on its toggle closes the menu and gives focus back', async ({
  page,
}) => {
  await load(page)
  await recordChanges(page)
  const toggle = page.locator('#open-top')
  const at = (await toggle.boundingBox())!
  const dialog = await open(page)
  expect(
    await dialog.evaluate(
      (el) => getComputedStyle(el, '::backdrop').backgroundColor,
    ),
  ).toBe('rgba(0, 0, 0, 0)')

  await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(toggle).toBeFocused()
  expect(await changes(page)).toEqual(['true', 'false backdrop'])
})

test('R-87: while it is open, the keyboard cannot reach the bar', async ({
  page,
  browserName,
}) => {
  await load(page)
  await open(page)
  // WebKit's Tab skips links, as Safari's does by default; Option+Tab reaches them.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(tab)
    // In the menu, or past its end in the browser's own controls (the body), never on the page.
    expect(
      await page.evaluate(() => {
        const el = document.activeElement
        return !el || el === document.body ? 'none' : el.closest('dialog')?.id
      }),
    ).toMatch(/^(top-nav|none)$/)
  }
})

test('R-88: it unrolls from the bar, without fading or moving, and rolls back up', async ({
  page,
}) => {
  await load(page)
  const dialog = page.locator(nav)
  const look = () =>
    dialog.evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        clip: style.clipPath,
        opacity: Number(style.opacity),
        transform: style.transform,
        top: el.getBoundingClientRect().top,
      }
    })
  await page.evaluate(() => {
    const root = document.documentElement.style
    root.setProperty('--sf-duration-enter', '4s')
    root.setProperty('--sf-ease-enter', 'linear')
  })
  await page.locator('#open-top').click()
  await page.waitForTimeout(300)
  const opening = await look()
  const bottom = await barBottom(page)

  await page.evaluate(() =>
    document.documentElement.style.setProperty('--sf-duration-enter', '0s'),
  )
  await settled(dialog)
  const open = await look()
  expect(opening.clip).not.toBe(open.clip)
  expect(opening.opacity).toBe(1)
  expect(opening.transform).toBe('none')
  expect(Math.abs(opening.top - bottom)).toBeLessThan(1)

  await page.evaluate(() =>
    document.documentElement.style.setProperty('--sf-duration-exit', '4s'),
  )
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closing')
  await page.waitForTimeout(300)
  const closing = await look()
  expect(closing.clip).not.toBe(open.clip)
  expect(closing.opacity).toBe(1)
  expect(closing.transform).toBe('none')
})

test('R-88: with reduced motion it appears at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const dialog = page.locator(nav)
  await page.locator('#open-top').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  expect(await dialog.evaluate((el) => el.getAnimations().length)).toBe(0)
})

test('R-89: a group opens and closes by press, Enter and Space; the one with the current page starts open', async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page)
  const group = (name: string) =>
    dialog.locator('details.sf-mobile-nav__group', {
      has: page.locator('summary', { hasText: name }),
    })

  await expect(group('Mobile nav')).toHaveAttribute('open', '')
  await expect(group('Components')).not.toHaveAttribute('open')
  await expect(dialog.getByRole('link', { name: 'Top sheet' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  const summary = group('Components').locator('summary')
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await summary.click()
  await expect(group('Components')).toHaveAttribute('open', '')
  await expect(dialog.getByRole('link', { name: 'Modal' })).toBeVisible()
  // Polled: the caret turns with a transition.
  await expect
    .poll(() =>
      summary
        .locator('.sf-caret')
        .evaluate((el) => getComputedStyle(el).rotate),
    )
    .toBe('180deg')
  await summary.click()
  await expect(group('Components')).not.toHaveAttribute('open')

  const other = group('On this page').locator('summary')
  await other.focus()
  await page.keyboard.press('Enter')
  await expect(group('On this page')).toHaveAttribute('open', '')
  await page.keyboard.press('Space')
  await expect(group('On this page')).not.toHaveAttribute('open')
  await expect(dialog).toHaveAttribute('data-state', 'open')
})

test('R-89: links in a group close the menu and are followed, in-page ones too', async ({
  page,
}) => {
  await load(page)
  let dialog = await open(page)
  await dialog.locator('summary', { hasText: 'On this page' }).click()
  await dialog.getByRole('link', { name: 'Second section' }).click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page).toHaveURL(/#second$/)
  await expect(page.locator('#second-title')).toBeInViewport()

  dialog = await open(page)
  await dialog.locator('summary', { hasText: 'Components' }).click()
  await dialog.getByRole('link', { name: 'Modal' }).click()
  await expect(page).toHaveURL(/\/modal\/$/)
})

test('React: the top sheet starts under its bar mid-page, and a group follows the current view', async ({
  page,
}) => {
  await load(page)
  const toggle = page.locator('#react-open-top')
  await toggle.scrollIntoViewIfNeeded()
  const dialog = await open(page, '#react-open-top', '#react-top-nav')
  const bar = await page
    .locator('.react-bar')
    .evaluate((el) => el.getBoundingClientRect().bottom)
  expect(Math.abs((await dialog.boundingBox())!.y - bar)).toBeLessThan(1)

  const account = dialog.locator('details.sf-mobile-nav__group')
  await expect(account).not.toHaveAttribute('open')
  await account.locator('summary').click()
  await dialog.getByRole('link', { name: 'Settings' }).click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-top-view')).toHaveText('settings')
  await expect(page.locator('#react-top-log')).toHaveText(
    'true, false navigate',
  )

  await toggle.click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(account).toHaveAttribute('open', '')
  await expect(dialog.getByRole('link', { name: 'Settings' })).toHaveAttribute(
    'aria-current',
    'page',
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('R-86, R-87, R-89: it opens under the bar, with a clear backdrop, and groups open', async ({
    page,
  }) => {
    await page.goto('/mobile-nav/top/')
    test.skip(
      !(await page.evaluate(() => 'command' in HTMLButtonElement.prototype)),
      'no Invoker Commands in this browser',
    )
    await page.locator('#open-top').click()
    const dialog = page.locator(nav)
    await expect(dialog).toBeVisible()
    await settled(dialog)
    const box = (await dialog.boundingBox())!
    expect(Math.round(box.y)).toBe(FIXED_TOP)
    expect(Math.round(box.y + box.height)).toBe(800)
    expect(
      await dialog.evaluate(
        (el) => getComputedStyle(el, '::backdrop').backgroundColor,
      ),
    ).toBe('rgba(0, 0, 0, 0)')

    const summary = dialog.locator('summary', { hasText: 'Components' })
    await summary.click()
    await expect(dialog.getByRole('link', { name: 'Modal' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})
