import { expect, test, type Page } from '@playwright/test'

// Decision 0006: in the Next.js App Router, a page imports only base.css and each @subfloor/react
// component brings its own styles; a page without components carries none of them.

/** Every CSS rule the page has loaded, as text. */
const loadedCss = (page: Page) =>
  page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => {
        try {
          return [...sheet.cssRules].map((rule) => rule.cssText)
        } catch {
          return []
        }
      })
      .join('\n'),
  )

test('the components are styled by their own CSS, with only base.css imported', async ({
  page,
}) => {
  await page.goto('/')
  // Tokens from base.css.
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--sf-color-surface')
        .trim(),
    ),
  ).not.toBe('')

  await page.locator('#open-modal').click()
  const modal = page.locator('#modal')
  await expect(modal).toHaveAttribute('data-state', 'open')
  expect(
    await modal.evaluate((el) => getComputedStyle(el).borderTopLeftRadius),
  ).toBe('12px')
  await page.keyboard.press('Escape')
  await expect(modal).toHaveAttribute('data-state', 'closed')

  await page.locator('#menu-trigger').click()
  const menu = page.locator('#menu')
  await expect(menu).toHaveAttribute('data-state', 'open')
  expect(await menu.evaluate((el) => getComputedStyle(el).display)).toBe('flex')
  await page.keyboard.press('Escape')

  await page.locator('#show-snackbar').click()
  const snackbar = page.locator('.sf-snackbar[data-state="open"]')
  await expect(snackbar).toBeVisible()
  expect(await snackbar.evaluate((el) => getComputedStyle(el).position)).toBe(
    'fixed',
  )
})

// Which components' styles each page may load: exactly those of what it renders.
const all = [
  'sf-dialog',
  'sf-mobile-nav',
  'sf-popover',
  'sf-menu',
  'sf-snackbar',
  'sf-caret',
  'sf-field',
  'sf-select',
  'sf-segmented',
  'sf-button',
  'sf-choice',
  'sf-date',
  'sf-time',
]
const pages = [
  { path: '/plain', what: 'no component', styles: [] },
  { path: '/snackbar-only', what: 'a client page', styles: ['sf-snackbar'] },
  {
    path: '/menu-only',
    what: 'a server component',
    styles: ['sf-popover', 'sf-menu', 'sf-caret'],
  },
  {
    path: '/select-only',
    what: 'a server component',
    styles: ['sf-caret', 'sf-field', 'sf-select'],
  },
  {
    path: '/segmented',
    what: 'a server component and a client one',
    styles: ['sf-segmented'],
  },
  {
    path: '/button',
    what: 'a server component and client ones',
    styles: ['sf-button'],
  },
  {
    path: '/choices',
    what: 'a server component',
    styles: ['sf-field', 'sf-choice'],
  },
  {
    path: '/date',
    what: 'a server component',
    styles: ['sf-dialog', 'sf-popover', 'sf-field', 'sf-date'],
  },
  {
    path: '/time',
    what: 'a server component',
    styles: ['sf-dialog', 'sf-popover', 'sf-field', 'sf-time'],
  },
  {
    path: '/fields',
    what: 'a server component',
    styles: ['sf-field'],
  },
]
for (const { path, what, styles } of pages) {
  test(`${path} (${what}) loads only the styles it uses`, async ({ page }) => {
    await page.goto(path)
    const css = await loadedCss(page)
    expect(css).toContain('--sf-color-surface')
    expect(all.filter((name) => css.includes(`.${name}`))).toEqual(styles)
  })
}
