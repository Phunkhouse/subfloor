import { expect, test, type Page } from '@playwright/test'

// The theme menu: R-76 to R-80 in docs/SPEC.md (decision 0020). Next.js's hydration with the head
// script: apps/next-fixture/e2e/theme-menu.spec.ts. The menu's own keyboard: R-19 (popover.spec.ts).

const LIGHT_SURFACE = 'rgb(255, 255, 255)'
const DARK_SURFACE = 'rgb(24, 24, 27)'

const trigger = (page: Page) => page.locator('#theme-trigger')
const item = (page: Page, name: string) =>
  page.locator('#theme').getByRole('menuitemradio', { name })

/** The kit's surface colour as drawn on the page. */
const surface = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--sf-color-surface)'
    document.body.append(probe)
    const colour = getComputedStyle(probe).backgroundColor
    probe.remove()
    return colour
  })

const root = (page: Page) =>
  page.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-theme'),
    scheme: document.documentElement.style.colorScheme,
  }))

const stored = (page: Page) =>
  page.evaluate(() => localStorage.getItem('sf-theme'))

/** Opens the page with the theme menu's script ready. */
async function load(page: Page, path = '/theme-menu/') {
  await page.goto(path)
  if (path === '/theme-menu/')
    // The script has marked one choice. By attribute: the closed menu's items are hidden, so a
    // role does not find them.
    await expect(page.locator('#theme [aria-checked="true"]')).toHaveCount(1)
}

async function choose(page: Page, name: string) {
  await trigger(page).click()
  await item(page, name).click()
  await expect(page.locator('#theme')).toBeHidden()
}

test('R-76: light and dark win over the device; System follows it', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await load(page)
  expect(await root(page)).toEqual({ theme: null, scheme: 'light dark' })
  expect(await surface(page)).toBe(LIGHT_SURFACE)

  await choose(page, 'Dark')
  expect(await root(page)).toEqual({ theme: 'dark', scheme: 'dark' })
  expect(await surface(page)).toBe(DARK_SURFACE)

  await page.emulateMedia({ colorScheme: 'dark' })
  await choose(page, 'Light')
  expect(await root(page)).toEqual({ theme: 'light', scheme: 'light' })
  expect(await surface(page)).toBe(LIGHT_SURFACE)

  await choose(page, 'System')
  expect(await root(page)).toEqual({ theme: null, scheme: 'light dark' })
  expect(await surface(page)).toBe(DARK_SURFACE)
  await page.emulateMedia({ colorScheme: 'light' })
  expect(await surface(page)).toBe(LIGHT_SURFACE)
})

test('R-77: the choice is stored and on <html> before the page is drawn, on every page', async ({
  page,
}) => {
  await load(page)
  await choose(page, 'Dark')
  expect(await stored(page)).toBe('dark')

  // Read as soon as the page is parsed: the head script has run, the module scripts have not.
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () =>
      Object.assign(window, {
        early: document.documentElement.getAttribute('data-theme'),
      }),
    )
  })
  for (const path of ['/theme-menu/', '/modal/']) {
    await page.goto(path)
    expect(
      await page.evaluate(() => (window as { early?: string }).early),
    ).toBe('dark')
  }

  await load(page)
  await choose(page, 'System')
  expect(await stored(page)).toBeNull()
  await page.reload()
  expect(await root(page)).toEqual({ theme: null, scheme: 'light dark' })
})

test('R-78: where storage is blocked, the choice still holds on the page', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  await load(page)
  await choose(page, 'Dark')
  expect(await root(page)).toEqual({ theme: 'dark', scheme: 'dark' })
  await trigger(page).click()
  await expect(item(page, 'Dark')).toHaveAttribute('aria-checked', 'true')
  expect(errors).toEqual([])
})

test('R-79: the current choice is marked, also on the button, and stays in step with a row and other tabs', async ({
  page,
  context,
}) => {
  await load(page)
  const icon = (choice: string) =>
    trigger(page).locator(`[data-choice="${choice}"]`)
  await expect(icon('system')).toBeVisible()
  await expect(icon('dark')).toBeHidden()

  await choose(page, 'Dark')
  await expect(icon('dark')).toBeVisible()
  await expect(icon('system')).toBeHidden()
  await expect(page.locator('#theme-row input[value="dark"]')).toBeChecked()
  await trigger(page).click()
  await expect(item(page, 'Dark')).toHaveAttribute('aria-checked', 'true')
  await expect(item(page, 'System')).toHaveAttribute('aria-checked', 'false')
  await page.keyboard.press('Escape')

  // The row changes the menu, and the React demo's menu and row too.
  await page.locator('#theme-row input[value="light"]').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(icon('light')).toBeVisible()
  await expect(
    page.locator('#react-theme-trigger [data-choice="light"]'),
  ).toBeVisible()
  await expect(
    page.locator('#react-theme-row input[value="light"]'),
  ).toBeChecked()

  // Another tab follows at once.
  const other = await context.newPage()
  await load(other)
  await choose(other, 'Dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(icon('dark')).toBeVisible()
  await expect(page.locator('#theme-row input[value="dark"]')).toBeChecked()
})

test('R-80: the keyboard chooses, and focus goes back to the button', async ({
  page,
}) => {
  await load(page)
  await trigger(page).focus()
  await page.keyboard.press('Enter')
  await expect(item(page, 'System')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(item(page, 'Dark')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#theme')).toBeHidden()
  await expect(trigger(page)).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  // It opens on the current choice; typed letters reach another.
  await page.keyboard.press('ArrowDown')
  await expect(item(page, 'Dark')).toBeFocused()
  await page.keyboard.press('l')
  await expect(item(page, 'Light')).toBeFocused()
  await page.keyboard.press(' ')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('R-80: the React menu works the same after hydration', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  await page.locator('#react-theme-trigger').click()
  await expect(
    page.locator('#react-theme').getByRole('menuitemradio', { name: 'System' }),
  ).toHaveAttribute('aria-checked', 'true')
  await page
    .locator('#react-theme')
    .getByRole('menuitemradio', { name: 'Dark' })
    .click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(
    page.locator('#react-theme-row input[value="dark"]'),
  ).toBeChecked()
  await expect(trigger(page).locator('[data-choice="dark"]')).toBeVisible()
})
