import { expect, test, type Page } from '@playwright/test'

// R-218 (SUB-134): focus goes back also while the page is still loading a stylesheet. WebKit's
// `focus()` then does not bring styles up to date first, and still takes the page for inert right
// after a modal has closed. Found in Kultomat, as a rare failure on a first opening.

/** Adds a stylesheet that keeps loading until the returned function is called. */
async function holdStylesheet(page: Page) {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/held.css', async (route) => {
    await held
    await route.fulfill({ contentType: 'text/css', body: '' })
  })
  const asked = page.waitForRequest('**/held.css')
  await page.evaluate(() => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = '/held.css'
    link.id = 'held'
    document.head.append(link)
  })
  await asked
  return async () => {
    // Still loading: otherwise the test has shown nothing.
    expect(
      await page
        .locator('#held')
        .evaluate((link: HTMLLinkElement) => link.sheet === null),
    ).toBe(true)
    release()
    await page.unrouteAll({ behavior: 'wait' })
  }
}

test('R-218: focus goes back to the opener', async ({ page }) => {
  await page.goto('/modal/')
  const dialog = page.locator('#demo-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  const release = await holdStylesheet(page)
  await page.locator('#open-modal').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#open-modal')).toBeFocused()
  await release()
})

test('R-218: focus goes where an sf:closed listener puts it', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#cancel-order')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  const release = await holdStylesheet(page)
  await page.locator('[data-order="Order 201"]').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.locator('#cancel-order-confirm').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#orders-title')).toBeFocused()
  await release()
})

test('R-218: focus goes where React returnFocus puts it', async ({ page }) => {
  await page.goto('/modal/')
  const dialog = page.locator('#react-orders-modal')
  // Hydrated: the click reaches React.
  await expect
    .poll(async () => {
      await page.locator('[data-order="Order 101"]').click()
      return dialog.getAttribute('data-state')
    })
    .toBe('open')
  const release = await holdStylesheet(page)
  await page.locator('#react-orders-confirm').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-orders-title')).toBeFocused()
  await release()
})

test('R-218: a sidepanel that switches form while open keeps focus, and gives it back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 800 })
  await page.goto('/sidepanel/beside/')
  const dialog = page.locator('#item-panel')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  const release = await holdStylesheet(page)
  await page.locator('#order-2').click()
  await expect(dialog).toHaveAttribute('data-mode', 'inline')
  const note = page.locator('#item-note')
  await note.focus()
  await page.setViewportSize({ width: 390, height: 800 })
  await expect(dialog).toHaveAttribute('data-mode', 'modal')
  await expect(note).toBeFocused()
  await page.setViewportSize({ width: 1000, height: 800 })
  await expect(dialog).toHaveAttribute('data-mode', 'inline')
  await expect(note).toBeFocused()
  await page.setViewportSize({ width: 390, height: 800 })
  await expect(dialog).toHaveAttribute('data-mode', 'modal')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#order-2')).toBeFocused()
  await release()
})
