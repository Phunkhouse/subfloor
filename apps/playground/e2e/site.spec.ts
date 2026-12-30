import { expect, type Page, test } from '@playwright/test'

// The playground's own header (SUB-8): on wider screens one row with a Components button that opens
// the kit's popover, on phones the kit's mobile nav, closed by its closeAt when the window grows.
const menu = '#site-menu'

test.describe('phone width', () => {
  test.use({ viewport: { width: 390, height: 800 } })

  test('the header has a Menu button, and the menu lists the pages with the current one marked', async ({
    page,
  }) => {
    await page.goto('/modal/')
    // data-state appears once the core's script has picked the menu up.
    await page.waitForFunction(
      () => !!document.querySelector('#site-menu[data-state]'),
    )
    await expect(page.locator('.site-links')).toBeHidden()
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    const dialog = page.locator(menu)
    await expect(dialog).toHaveAttribute('data-state', 'open')
    await expect(
      dialog.getByRole('link', { name: 'Modal', exact: true }),
    ).toHaveAttribute('aria-current', 'page')
    await dialog.getByRole('link', { name: 'Sidepanel and Sheet' }).click()
    await expect(page).toHaveURL(/\/sidepanel\/$/)
    await expect(page.locator('main h1')).toHaveText('Sidepanel and Sheet')
  })

  test('growing the window past 768px closes the menu', async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(
      () => !!document.querySelector('#site-menu[data-state]'),
    )
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    const dialog = page.locator(menu)
    await expect(dialog).toHaveAttribute('data-state', 'open')
    await page.setViewportSize({ width: 1024, height: 800 })
    await expect(dialog).toHaveAttribute('data-state', 'closed')
    await expect(page.locator('.site-links')).toBeVisible()
  })
})

test.describe('wide screen', () => {
  test.use({ viewport: { width: 1024, height: 800 } })

  test('the header shows the links inline and no Menu button', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator('.site-links')).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Menu', exact: true }),
    ).toBeHidden()
  })
})

const panel = (page: Page) => page.locator('#site-components')
const components = (page: Page) =>
  page.getByRole('button', { name: 'Components', exact: true })

/** Where the links inside `selector` go. */
const hrefs = (page: Page, selector: string) =>
  page
    .locator(`${selector} a`)
    .evaluateAll((all) => all.map((el) => el.getAttribute('href')))

/** Loads the page, with the header's script running. */
async function loadWide(page: Page, path: string) {
  await page.setViewportSize({ width: 1024, height: 800 })
  await page.goto(path)
  await expect(panel(page)).toHaveAttribute('data-state', 'closed')
}

test('the Components panel lists the components by group, with the current one marked', async ({
  page,
}) => {
  await loadWide(page, '/button/')
  await expect(components(page)).toHaveClass(/current/)
  await components(page).click()
  await expect(components(page)).toHaveAttribute('aria-expanded', 'true')
  const list = (name: string) =>
    panel(page).getByRole('list', { name, exact: true }).getByRole('link')
  await expect(list('top layer')).toHaveText([
    'Modal',
    'Sidepanel and Sheet',
    'Mobile nav',
    'Popover and Menu',
    'Snackbar',
    'Theme menu',
  ])
  await expect(list('controls')).toHaveText([
    'Form fields',
    'Date field',
    'Calendar',
    'Time field',
    'Number field',
    'File field',
    'Checkbox, radio and switch',
    'Segmented',
    'Button',
  ])
  await expect(list('content')).toHaveText([
    'Scroll row',
    'Skeleton',
    'Banner and Note',
    'Tag and Count',
    'Empty state',
    'Disclosure',
  ])
  await expect(panel(page).locator('[aria-current="page"]')).toHaveText(
    'Button',
  )
  await list('top layer').first().click()
  await expect(page).toHaveURL(/\/modal\/$/)
  await expect(panel(page)).toBeHidden()
})

test('every page is in the header, and Components is marked only on their pages', async ({
  page,
}) => {
  for (const path of ['/', '/react/']) {
    await loadWide(page, path)
    await expect(components(page)).not.toHaveClass(/current/)
    await expect(
      page.locator('.site-links > a[aria-current="page"]'),
    ).toHaveCount(1)
    const all = await hrefs(page, menu)
    expect(all.length).toBeGreaterThan(8)
    expect((await hrefs(page, '.site-links')).sort()).toEqual(all.sort())
  }
})

test('the Components panel works with the keyboard, and Escape gives focus back', async ({
  page,
  browserName,
}) => {
  await loadWide(page, '/')
  await components(page).focus()
  await page.keyboard.press('Enter')
  await expect(panel(page)).toBeVisible()
  // WebKit's Tab skips links, as Safari's does by default; Option+Tab reaches them.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(
    panel(page).getByRole('link', { name: 'Modal', exact: true }),
  ).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(panel(page)).toBeHidden()
  await expect(components(page)).toBeFocused()
})

test("the Components panel closes when the page is left or the window becomes a phone's", async ({
  page,
}) => {
  await loadWide(page, '/')
  await components(page).click()
  await expect(panel(page)).toHaveAttribute('data-state', 'open')
  // Sent by hand: the browser may not keep the page here.
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await expect(panel(page)).toHaveAttribute('data-state', 'closed')

  await components(page).click()
  await expect(panel(page)).toHaveAttribute('data-state', 'open')
  await page.setViewportSize({ width: 600, height: 800 })
  await expect(panel(page)).toHaveAttribute('data-state', 'closed')
  await expect(components(page)).toBeHidden()
  await page.setViewportSize({ width: 1024, height: 800 })
  await expect(components(page)).toBeVisible()
  await expect(panel(page)).toBeHidden()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('a phone lists every page instead of the Menu button', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 })
    await page.goto('/button/')
    await expect(
      page.getByRole('button', { name: 'Menu', exact: true }),
    ).toBeHidden()
    await expect(components(page)).toBeHidden()
    const links = page
      .getByRole('navigation', { name: 'All pages' })
      .getByRole('link')
    await expect(links).toHaveCount((await hrefs(page, menu)).length)
    for (const link of await links.all()) await expect(link).toBeVisible()
    await links.filter({ hasText: 'Snackbar' }).click()
    await expect(page).toHaveURL(/\/snackbar\/$/)
  })

  test('a wider screen still opens the Components panel', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 })
    await page.goto('/')
    await expect(page.locator('.all-links')).toBeHidden()
    await components(page).click()
    await panel(page).getByRole('link', { name: 'Segmented' }).click()
    await expect(page).toHaveURL(/\/segmented\/$/)
  })
})

test('the logo is the favicon', async ({ page, request }) => {
  await page.goto('/modal/')
  const href = await page.locator('link[rel="icon"]').getAttribute('href')
  const response = await request.get(href!)
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toContain('image/svg+xml')
})

/** Loads the page with the visitor's text size: 16px, or larger. */
/** Serves the page with this text size, and any `before` markup in front of the home page's lead. */
async function withText(page: Page, path: string, text: number, before = '') {
  await page.route(
    (url) => url.pathname === path.split('#')[0],
    async (route) => {
      const response = await route.fetch()
      const body = (await response.text())
        .replace('<html', `<html style="font-size: ${text}px"`)
        .replace('<p class="lead"', `${before}<p class="lead"`)
      await route.fulfill({ response, body })
    },
  )
}

async function loadWithText(page: Page, path: string, text: number) {
  await withText(page, path, text)
  await page.goto(path)
  await page.evaluate(() => document.fonts.ready.then(() => true))
}

/** The header's place on the screen, and the room kept for it (`--sf-fixed-top`). */
const header = (page: Page) =>
  page.evaluate(() => {
    const box = document.querySelector('.site-header')!.getBoundingClientRect()
    const root = getComputedStyle(document.documentElement)
    return {
      top: Math.round(box.top),
      bottom: box.bottom,
      height: box.height,
      room: parseFloat(root.scrollPaddingTop),
    }
  })

for (const text of [16, 24]) {
  for (const width of [390, 768, 900, 1024, 1280]) {
    test(`${width}px, ${text}px text: the header stays at the top, with just enough room kept for it, and the Components panel fits`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await loadWithText(page, '/modal/', text)
      await page.evaluate(() => window.scrollTo(0, 600))
      await expect.poll(async () => (await header(page)).top).toBe(0)
      const { height, room } = await header(page)
      // One row, or with large text on a narrow screen, two.
      expect(height).toBeLessThanOrEqual(text === 16 ? 72 : 160)
      expect(room).toBeGreaterThanOrEqual(height)
      expect(room).toBeLessThanOrEqual(height + 24)
      if (width < 768) return
      await components(page).click()
      await expect(panel(page)).toHaveAttribute('data-state', 'open')
      const box = (await panel(page).boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      expect(box.y + box.height).toBeLessThanOrEqual(800)
      // Nothing inside is cut off sideways.
      expect(
        await panel(page).evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(0)
    })
  }

  test(`${text}px text: the header does not cover the target of a link, also one opened from elsewhere`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 })
    await loadWithText(page, '/#gallery-title', text)
    const gap = async () => {
      const top = await page
        .locator('#gallery-title')
        .evaluate((el) => el.getBoundingClientRect().top)
      return top - (await header(page)).bottom
    }
    const near = async () => {
      await expect.poll(gap).toBeGreaterThanOrEqual(0)
      await expect.poll(gap).toBeLessThanOrEqual(24)
    }
    await near()
    await page.evaluate(() => {
      window.scrollTo(0, 0)
      location.hash = ''
      location.hash = 'gallery-title'
    })
    await near()
  })
}

/** Holds the web fonts back until the returned function is called. */
async function holdFonts(page: Page): Promise<() => void> {
  let release = () => {}
  const released = new Promise<void>((resolve) => (release = resolve))
  await page.route(/\.woff2/, async (route) => {
    await released
    await route.continue()
  })
  return release
}

// SUB-29: the fonts arrive after the browser has scrolled to a link's target, and the text above
// it wraps again. WebKit, unlike Chromium and Firefox, keeps the old scroll position.
test.describe('a font that arrives after the browser scrolled to a target', () => {
  const target = (page: Page) =>
    page
      .locator('#gallery-title')
      .evaluate((el) => Math.round(el.getBoundingClientRect().top + scrollY))
  const gap = async (page: Page) =>
    (await page
      .locator('#gallery-title')
      .evaluate((el) => el.getBoundingClientRect().top)) -
    (await header(page)).bottom
  const isNear = async (page: Page) => {
    await expect.poll(() => gap(page)).toBeGreaterThanOrEqual(0)
    await expect.poll(() => gap(page)).toBeLessThanOrEqual(24)
  }
  const fonts = (page: Page) =>
    page.evaluate(async () => {
      await document.fonts.ready
      // Let anything that follows the new layout run.
      for (let i = 0; i < 3; i++)
        await new Promise((resolve) => requestAnimationFrame(resolve))
    })

  // Text above the target that the web font is sure to wrap again. The page's own text does not
  // do it reliably: in CI's Linux image, body text wraps the same in the fallback font as in
  // Geist, and only the old title wrapped differently. A monospace fallback is much wider.
  const filler = `<p style="font-family: 'Geist Variable', monospace">${'Subfloor keeps the page still behind a modal and gives focus back to the button that opened it. '.repeat(6)}</p>`

  /** Opens the page with its fonts held back, scrolled to the target by the browser. */
  async function loadHeld(page: Page, link: 'in the address' | 'followed') {
    await page.setViewportSize({ width: 390, height: 800 })
    const release = await holdFonts(page)
    await withText(page, '/#gallery-title', 24, filler)
    // Not the load event: it waits for the fonts.
    const path = link === 'followed' ? '/' : '/#gallery-title'
    await page.goto(path, { waitUntil: 'domcontentloaded' })
    if (link === 'followed')
      await page.evaluate(() =>
        new Promise((resolve) => {
          addEventListener('hashchange', resolve, { once: true })
          location.hash = 'gallery-title'
        }).then(() => true),
      )
    await isNear(page)
    return async () => {
      const before = await target(page)
      release()
      await page.waitForLoadState('load')
      await fonts(page)
      // Or the test proves nothing.
      expect(Math.abs((await target(page)) - before)).toBeGreaterThan(24)
    }
  }

  for (const link of ['in the address', 'followed'] as const)
    test(`the target stays just below the header (link ${link})`, async ({
      page,
    }) => {
      const fontsArrive = await loadHeld(page, link)
      await fontsArrive()
      await isNear(page)
    })

  for (const distance of [-300, 40]) {
    test(`a visitor who scrolled ${distance}px meanwhile is not taken back`, async ({
      page,
    }) => {
      const fontsArrive = await loadHeld(page, 'in the address')
      const before = await gap(page)
      await page.evaluate((by) => window.scrollBy(0, by), distance)
      const scrolled = await page.evaluate(() => window.scrollY)
      await fontsArrive()
      const after = await page.evaluate(() => window.scrollY)
      // The browser may keep what is on screen in place, or keep its scroll position.
      const kept = Math.abs(after - scrolled) <= 2
      const anchored = Math.abs((await gap(page)) - (before - distance)) <= 4
      expect(kept || anchored).toBe(true)
      expect(Math.abs((await gap(page)) - before)).toBeGreaterThan(24)
    })
  }

  test('a reload elsewhere on the page stays there', async ({ page }, info) => {
    test.skip(
      !info.project.name.includes('chromium'),
      'on this reload, WebKit goes to the top and Firefox to the target, also without the script',
    )
    const fontsArrive = await loadHeld(page, 'in the address')
    await fontsArrive()
    await page.unroute(/\.woff2/)
    const release = await holdFonts(page)
    await page.evaluate(() => window.scrollTo(0, 4000))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(4000)
    await page.reload({ waitUntil: 'domcontentloaded' })
    release()
    await page.waitForLoadState('load')
    await fonts(page)
    // Some browsers go back to the old place only after the load event.
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(3000)
  })
})

test('the focused skip link is in front of the header', async ({ page }) => {
  await page.goto('/modal/')
  const skip = page.locator('.skip-link')
  await skip.focus()
  expect(
    await skip.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const x = box.x + box.width / 2
      return document.elementFromPoint(x, box.y + box.height / 2) === el
    }),
  ).toBe(true)
})

test('the room kept for the header follows a change of the text size or the window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/modal/')
  const extra = async () => {
    const { height, room } = await header(page)
    return Math.round(room - height)
  }
  await expect.poll(extra).toBe(16)
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '24px'
  })
  await expect.poll(extra).toBe(16)
  // Too low for a header that stays.
  await page.setViewportSize({ width: 1280, height: 320 })
  await expect.poll(async () => (await header(page)).room).toBe(0)
  await page.evaluate(() => window.scrollTo(0, 600))
  await expect
    .poll(async () => (await header(page)).bottom)
    .toBeLessThanOrEqual(0)
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect.poll(extra).toBe(16)
})

for (const path of [
  '/',
  '/modal/',
  '/sidepanel/',
  '/form-fields/',
  '/button/',
]) {
  test(`${path}: nothing is wider than a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready.then(() => true))
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320)
  })
}
