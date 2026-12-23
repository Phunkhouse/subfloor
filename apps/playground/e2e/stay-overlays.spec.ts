import { expect, test, type Page } from '@playwright/test'

// R-213: a React island that Astro's client router keeps on the page keeps the behaviour of its
// overlays and number fields, beside Astro components of the same kind.

const log = (page: Page) => page.locator('#stay-log')
const locked = (page: Page) =>
  page.evaluate(() => 'sfScrollLock' in document.documentElement.dataset)

async function go(page: Page, to: 'one' | 'two') {
  await page
    .locator(`#to-${to}`)
    .evaluate((link: HTMLAnchorElement) => link.click())
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Page ${to}`)
  // The page's scripts have run: the new Astro dialog has its behaviour.
  await expect(page.locator('#astro-dialog')).toHaveAttribute('data-state')
}

test.beforeEach(async ({ page }) => {
  await page.goto('/test/stay-overlays/one/')
  await expect(
    page.getByRole('region', { name: 'React island' }),
  ).toHaveAttribute('data-hydrated', '')
})

/** What the user does with each, and what React is told: each change once. */
const USES: Record<string, (page: Page, id: string) => Promise<string>> = {
  modal: async (page) => {
    await page.locator('#stay-open').click()
    await expect(page.locator('#stay-modal')).toHaveJSProperty('open', true)
    expect(await locked(page)).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.locator('#stay-modal')).toHaveJSProperty('open', false)
    await expect.poll(() => locked(page)).toBe(false)
    return 'modal false'
  },
  nav: async (page) => {
    await page.locator('#stay-nav-open').click()
    await expect(page.locator('#stay-nav')).toHaveJSProperty('open', true)
    // Closing on a link of this page is the mobile nav's own, not the dialog's.
    await page.locator('#stay-nav').getByRole('link', { name: 'Here' }).click()
    await expect(page.locator('#stay-nav')).toHaveJSProperty('open', false)
    return 'nav true, nav false'
  },
  popover: async (page) => {
    await page.locator('#stay-popover-trigger').click()
    await expect(page.locator('#stay-popover')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('#stay-popover')).toBeHidden()
    return 'popover true, popover false'
  },
  menu: async (page) => {
    await page.locator('#stay-menu-trigger').click()
    const items = page.locator('#stay-menu [role="menuitem"]')
    await expect(items.nth(0)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(items.nth(1)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#stay-menu')).toBeHidden()
    return 'chose Two'
  },
  theme: async (page) => {
    const dark = page.locator('#stay-theme [data-value="dark"]')
    await page.locator('#stay-theme-trigger').click()
    await dark.click()
    await expect(page.locator('#stay-theme')).toBeHidden()
    await expect(dark).toHaveAttribute('aria-checked', 'true')
    return 'none'
  },
  number: async (page) => {
    const input = page.locator('#stay-number')
    const before = Number(await input.inputValue())
    await input.focus()
    await page.keyboard.press('ArrowUp')
    await expect(input).toHaveValue(String(before + 1))
    return `number ${before + 1}`
  },
}

for (const [name, use] of Object.entries(USES))
  test(`R-213: React’s ${name} works and reports once after going there and back`, async ({
    page,
  }) => {
    for (const to of ['two', 'one', 'two'] as const) {
      await go(page, to)
      await page.locator('#stay-clear').click()
      await expect(log(page)).toHaveText('none')
      await expect(log(page)).toHaveText(await use(page, name))
    }
  })

for (const id of ['astro', 'kept'])
  test(`R-213: Astro’s ${id} dialog works after going there and back`, async ({
    page,
  }) => {
    const dialog = page.locator(`#${id}-dialog`)
    for (const to of ['two', 'one'] as const) {
      await go(page, to)
      await page.locator(`#${id}-open`).click()
      await expect(dialog).toHaveJSProperty('open', true)
      expect(await locked(page)).toBe(true)
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveJSProperty('open', false)
      await expect.poll(() => locked(page)).toBe(false)
    }
  })

for (const kind of ['astro', 'kept', 'stay'] as const)
  test(`R-213: leaving with the ${kind} dialog open closes it, and it opens again`, async ({
    page,
  }) => {
    const dialog = page.locator(
      kind === 'stay' ? '#stay-modal' : `#${kind}-dialog`,
    )
    const open = page.locator(`#${kind}-open`)
    await page.evaluate(() => window.scrollTo(0, 40))
    await open.click()
    await expect.poll(() => locked(page)).toBe(true)
    await go(page, 'two')
    await expect(dialog).toHaveJSProperty('open', false)
    expect(await locked(page)).toBe(false)
    await expect(log(page)).toHaveText(kind === 'stay' ? 'modal false' : 'none')
    // At the top of the new page, not at the old page's offset.
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await open.click()
    await expect(dialog).toHaveJSProperty('open', true)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveJSProperty('open', false)
    await expect.poll(() => locked(page)).toBe(false)
  })

for (const id of ['stay-popover', 'stay-menu', 'stay-theme'])
  test(`R-213: leaving with ${id} open closes it, and it opens again`, async ({
    page,
  }) => {
    const panel = page.locator(`#${id}`)
    const button = page.locator(`#${id}-trigger`)
    await button.click()
    await expect(panel).toBeVisible()
    await go(page, 'two')
    await expect(panel).toBeHidden()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    if (id === 'stay-popover')
      await expect(log(page)).toHaveText('popover true, popover false')
    await button.click()
    await expect(panel).toBeVisible()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
  })

test('R-213: a sidepanel beside the page stays open, and closes on Escape', async ({
  page,
}) => {
  const panel = page.locator('#stay-panel')
  await page.locator('#stay-panel-open').click()
  await expect(panel).toHaveAttribute('data-mode', 'inline')
  await go(page, 'two')
  await expect(panel).toHaveJSProperty('open', true)
  await expect(log(page)).toHaveText('panel true')
  await panel.getByRole('button').first().focus()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveJSProperty('open', false)
  await expect(log(page)).toHaveText('panel true, panel false')
})
