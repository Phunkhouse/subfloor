import { expect, test, type Page } from '@playwright/test'

// Colours follow the page's `color-scheme`: R-41 in docs/SPEC.md (Next.js's CSS build in
// apps/next-fixture, the two lists of dark values in packages/core/test/tokens.test.ts).

/** Every colour that is different in dark. */
const COLOURS = [
  '--sf-color-surface',
  '--sf-color-text',
  '--sf-color-muted',
  '--sf-color-border',
  '--sf-color-backdrop',
  '--sf-color-focus',
  '--sf-color-hover',
  '--sf-color-current',
  '--sf-color-danger',
  '--sf-color-success',
  '--sf-field-border-color',
  '--sf-snackbar-bg',
  '--sf-snackbar-color',
]

const LIGHT_SURFACE = 'rgb(255, 255, 255)'
const DARK_SURFACE = 'rgb(24, 24, 27)'

/** Opens a page on a device set to `device`, whose project chose `scheme` ('' sets nothing). */
async function load(page: Page, device: 'light' | 'dark', scheme: string) {
  await page.emulateMedia({ colorScheme: device })
  await page.goto('/modal/')
  // The playground sets `color-scheme: light dark`; `normal` is the same as not setting it.
  await page.evaluate((value) => {
    document.documentElement.style.colorScheme = value || 'normal'
  }, scheme)
}

/** The colours as the browser draws them inside `parent`. */
const colours = (page: Page, parent = 'body') =>
  page.evaluate(
    ([selector, names]) => {
      const probe = document.createElement('div')
      document.querySelector(selector as string)!.append(probe)
      const found = (names as string[]).map((name) => {
        probe.style.backgroundColor = `var(${name})`
        return getComputedStyle(probe).backgroundColor
      })
      probe.remove()
      return found
    },
    [parent, COLOURS] as const,
  )

test("R-41: the project's choice wins over the device, for every colour", async ({
  page,
}) => {
  await load(page, 'light', 'light')
  const light = await colours(page)
  await load(page, 'dark', 'dark')
  const dark = await colours(page)
  expect(light[0]).toBe(LIGHT_SURFACE)
  expect(dark[0]).toBe(DARK_SURFACE)
  COLOURS.forEach((name, i) => expect(light[i], name).not.toBe(dark[i]))

  await load(page, 'dark', 'light')
  expect(await colours(page)).toEqual(light)
  await load(page, 'light', 'dark')
  expect(await colours(page)).toEqual(dark)
})

test('R-41: a page that supports both follows the device', async ({ page }) => {
  await load(page, 'light', 'light dark')
  expect((await colours(page))[0]).toBe(LIGHT_SURFACE)
  await load(page, 'dark', 'light dark')
  expect((await colours(page))[0]).toBe(DARK_SURFACE)
})

test('R-41: a page that sets no color-scheme stays light, as the browser draws it', async ({
  page,
}) => {
  await load(page, 'dark', '')
  expect((await colours(page))[0]).toBe(LIGHT_SURFACE)
})

test('R-41: a dark section of a light page is dark, also its tokens made from others', async ({
  page,
}) => {
  await load(page, 'light', 'light')
  const result = await page.evaluate(() => {
    const section = document.createElement('section')
    section.id = 'dark-section'
    section.style.colorScheme = 'dark'
    document.querySelector('main')!.append(section)
    const probe = document.createElement('div')
    // A token whose value is another token.
    probe.style.backgroundColor = 'var(--sf-segmented-current-bg)'
    section.append(probe)
    return getComputedStyle(probe).backgroundColor
  })
  expect(result).toBe(DARK_SURFACE)
  expect((await colours(page, '#dark-section'))[0]).toBe(DARK_SURFACE)
  expect((await colours(page))[0]).toBe(LIGHT_SURFACE)
})

for (const [device, scheme] of [
  ['light', 'dark'],
  ['dark', 'light'],
] as const) {
  test(`R-41: an open dialog and its backdrop are ${scheme} on a ${device} device`, async ({
    page,
  }) => {
    await load(page, device, scheme)
    await page.waitForFunction(() =>
      document.querySelector('#demo-modal')?.hasAttribute('data-state'),
    )
    await page.locator('#open-modal').click()
    const dialog = page.locator('#demo-modal')
    await expect(dialog).toHaveAttribute('data-state', 'open')
    await expect(dialog).toHaveCSS(
      'background-color',
      scheme === 'dark' ? DARK_SURFACE : LIGHT_SURFACE,
    )
    const backdrop = await dialog.evaluate(
      (el) => getComputedStyle(el, '::backdrop').backgroundColor,
    )
    expect(backdrop).toBe(
      (await colours(page))[COLOURS.indexOf('--sf-color-backdrop')],
    )
  })
}

test("R-41: a project's own colour still wins", async ({ page }) => {
  await load(page, 'light', 'dark')
  await page.addStyleTag({
    content: ':root { --sf-color-surface: rgb(1, 2, 3) }',
  })
  expect((await colours(page))[0]).toBe('rgb(1, 2, 3)')
})
