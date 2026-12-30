import { expect, test, type Page } from '@playwright/test'

// R-220 (SUB-138): the project's logo in the mobile nav's header, in place of the title, which
// still names the menu. Found in Eucal, whose phone menu covers the window.
test.use({ viewport: { width: 390, height: 800 } })

async function load(page: Page) {
  // Measured at rest: the opening slide would move the parts between two measurements.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/mobile-nav/')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('dialog[data-sf-dialog]')].every((d) =>
      d.hasAttribute('data-state'),
    ),
  )
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
}

async function open(page: Page, id: string, opener: string) {
  await page.locator(opener).click()
  const dialog = page.locator(id)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  return dialog
}

for (const [id, opener, name] of [
  ['#logo-nav', '#open-logo-nav', 'Site menu'],
  ['#react-logo-nav', '#react-open-logo-nav', 'React site menu'],
] as const) {
  test(`R-220: the logo is drawn and the title only names the menu (${id})`, async ({
    page,
  }) => {
    await load(page)
    const dialog = await open(page, id, opener)
    // The title alone names the dialog, its heading and its <nav>.
    await expect(dialog).toHaveAccessibleName(name)
    await expect(
      dialog.getByRole('heading', { name, exact: true }),
    ).toHaveCount(1)
    await expect(
      dialog.getByRole('navigation', { name, exact: true }),
    ).toHaveCount(1)

    const logo = dialog.locator('.sf-mobile-nav__logo')
    await expect(logo).toHaveAttribute('aria-hidden', 'true')
    const drawing = (await logo.locator('svg').boundingBox())!
    expect(drawing.width).toBeCloseTo(112, 1)
    expect(drawing.height).toBeCloseTo(28, 1)
    // The words take no room and are not drawn.
    const words = await dialog
      .locator('.sf-mobile-nav__name')
      .evaluate((el) => ({
        width: el.getBoundingClientRect().width,
        clip: getComputedStyle(el).clipPath,
      }))
    expect(words.width).toBeLessThanOrEqual(1.01)
    expect(words.clip).toBe('inset(50%)')

    // At the header's start, centred on the close button, which keeps its place.
    const header = (await dialog.locator('.sf-dialog__header').boundingBox())!
    const close = (await dialog.locator('.sf-dialog__close').boundingBox())!
    expect(Math.abs(drawing.x - header.x - 24)).toBeLessThan(1)
    expect(
      Math.abs(drawing.y + drawing.height / 2 - close.y - close.height / 2),
    ).toBeLessThan(1)
    expect(close.x).toBeGreaterThan(drawing.x + drawing.width)
  })
}

test('R-220: a menu over the whole window; a logo wider than the header narrows', async ({
  page,
}) => {
  await load(page)
  await page.locator('#logo-nav .sf-mobile-nav__logo svg').evaluate((el) => {
    el.setAttribute('width', '900')
  })
  const dialog = await open(page, '#logo-nav', '#open-logo-nav')
  const box = (await dialog.boundingBox())!
  expect(box.x).toBeCloseTo(0, 0)
  // The page's width: a classic scrollbar, as on Linux, keeps its track while it is open (R-02).
  const pageWidth = await page.evaluate(
    () => document.documentElement.clientWidth,
  )
  expect(box.width).toBeCloseTo(pageWidth, 0)
  const logo = (await dialog.locator('.sf-mobile-nav__logo svg').boundingBox())!
  const close = (await dialog.locator('.sf-dialog__close').boundingBox())!
  expect(logo.x + logo.width).toBeLessThanOrEqual(close.x)
  expect(close.x + close.width).toBeLessThanOrEqual(390)
})

test('R-220: beside an icon (R-170), a logo wider than the header narrows too', async ({
  page,
}) => {
  await load(page)
  await page.locator('#logo-nav .sf-dialog__title').evaluate((title) => {
    title.querySelector('svg')!.setAttribute('width', '900')
    const icon = document.createElement('span')
    icon.className = 'sf-dialog__icon'
    icon.setAttribute('aria-hidden', 'true')
    icon.innerHTML = '<svg width="20" height="20"></svg>'
    title.prepend(icon)
  })
  const dialog = await open(page, '#logo-nav', '#open-logo-nav')
  const icon = (await dialog.locator('.sf-dialog__icon').boundingBox())!
  const logo = (await dialog.locator('.sf-mobile-nav__logo svg').boundingBox())!
  const close = (await dialog.locator('.sf-dialog__close').boundingBox())!
  expect(icon.width).toBeCloseTo(20, 1)
  expect(logo.width).toBeGreaterThan(100)
  expect(logo.x).toBeGreaterThanOrEqual(icon.x + icon.width)
  expect(logo.x + logo.width).toBeLessThanOrEqual(close.x)
  expect(close.x + close.width).toBeLessThanOrEqual(390)
})

test('R-220: without a logo the title is drawn, in plain markup', async ({
  page,
}) => {
  await load(page)
  for (const [id, words] of [
    ['#site-nav', 'Menu'],
    ['#react-nav', 'React menu'],
  ] as const) {
    const title = page.locator(`${id} .sf-dialog__title`)
    await expect(title.locator('*')).toHaveCount(0)
    await expect(title).toHaveText(words)
  }
})

test("R-220: Astro's mobile nav passes on an icon before the title (R-170)", async ({
  page,
}) => {
  await load(page)
  const dialog = await open(page, '#icon-nav', '#open-icon-nav')
  await expect(dialog).toHaveAccessibleName('Sections')
  const title = dialog.locator('.sf-dialog__title')
  await expect(title).toContainText('Sections')
  const icon = title.locator('.sf-dialog__icon')
  await expect(icon).toHaveAttribute('aria-hidden', 'true')
  await expect(icon.locator('svg')).toBeVisible()
  await expect(title.locator('.sf-mobile-nav__logo')).toHaveCount(0)
  await expect(page.locator('#site-nav .sf-dialog__icon')).toHaveCount(0)
})
