import { expect, test, type Locator, type Page } from '@playwright/test'

// ScrollRow (SUB-115): its Tab stop follows controls that become focusable or not (R-108, COR-009),
// and it follows a choice the parent sets, for which there is no event (R-107, R-145, COR-010).

test.beforeEach(async ({ page }) => {
  await page.goto('/test/row-updates/')
  await expect(page.locator('#row-choices[data-hydrated]')).toHaveCount(1)
  await expect(page.locator('#actions[data-dir]')).toHaveCount(1)
})

const disable = (row: Locator, disabled: boolean) =>
  row.evaluate((el, value) => {
    for (const button of el.querySelectorAll('button')) button.disabled = value
  }, disabled)

/** In the page itself: a Playwright click could scroll the page or the row. */
const press = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el: HTMLElement) => el.click())

test('R-108: with its last control disabled the row is a Tab stop, both ways, and the arrows scroll it', async ({
  page,
  browserName,
}) => {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  const back = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'
  const row = page.locator('#actions')
  await expect(row).toHaveAttribute('tabindex', '-1')
  await disable(row, true)
  await expect(row).toHaveAttribute('tabindex', '0')

  await page.locator('#before-row').focus()
  await page.keyboard.press(tab)
  await expect(row).toBeFocused()
  // Playwright's WebKit does not scroll a focused box by arrow keys.
  if (browserName !== 'webkit') {
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => row.evaluate((el) => el.scrollLeft)).not.toBe(0)
  }
  await page.keyboard.press(tab)
  await expect(page.locator('#after-row')).toBeFocused()
  await page.keyboard.press(back)
  await expect(row).toBeFocused()

  await disable(row, false)
  await expect(row).toHaveAttribute('tabindex', '-1')
  await page.locator('#after-row').focus()
  await page.keyboard.press(back)
  await expect(row.locator('button').last()).toBeFocused()
})

test('R-108: the Tab stop follows links that lose their address, and tabindex', async ({
  page,
}) => {
  const row = page.locator('#links')
  await expect(row).toHaveAttribute('tabindex', '-1')
  await row.evaluate((el) => {
    for (const link of el.querySelectorAll('a')) link.removeAttribute('href')
  })
  await expect(row).toHaveAttribute('tabindex', '0')
  const first = row.locator('a').first()
  await first.evaluate((el) => (el.tabIndex = 0))
  await expect(row).toHaveAttribute('tabindex', '-1')
  await first.evaluate((el) => el.removeAttribute('tabindex'))
  await expect(row).toHaveAttribute('tabindex', '0')
})

test('R-108: a tabindex the project sets later stays', async ({ page }) => {
  const row = page.locator('#actions')
  await expect(row).toHaveAttribute('tabindex', '-1')
  await row.evaluate((el) => (el.tabIndex = 0))
  await disable(row, true)
  await disable(row, false)
  await page.waitForTimeout(100)
  await expect(row).toHaveAttribute('tabindex', '0')
})

test('R-108: a group disabled as a whole leaves its row to the browser', async ({
  page,
}) => {
  const row = page.locator('#group .sf-scroll-row')
  await expect(row).toHaveAttribute('tabindex', '-1')
  const set = (disabled: boolean) =>
    page
      .locator('#group')
      .evaluate(
        (el, value) => ((el as HTMLFieldSetElement).disabled = value),
        disabled,
      )
  await set(true)
  await expect(row).not.toHaveAttribute('tabindex')
  await set(false)
  await expect(row).toHaveAttribute('tabindex', '-1')
})

/** Whether the chosen item is whole inside its row's visible part. */
const chosenInView = (row: Locator) =>
  row.evaluate((el) => {
    const outer = el.getBoundingClientRect()
    const inner = el
      .querySelector('input:checked')!
      .closest('.sf-scroll-row > *')!
      .getBoundingClientRect()
    return inner.left >= outer.left - 1 && inner.right <= outer.right + 1
  })

for (const id of ['radios-ltr', 'radios-rtl', 'checkboxes', 'own-inputs'])
  test(`R-107, R-145: ${id}: the row follows a choice its parent sets, and only a new one`, async ({
    page,
  }) => {
    const row = page.locator(`#${id} .sf-scroll-row`)
    const left = () => row.evaluate((el) => el.scrollLeft)
    expect(await left()).toBe(0)
    const top = await page.evaluate(() => window.scrollY)
    await press(page, 'choose-last')
    await expect(row.locator('input').last()).toBeChecked()
    await expect.poll(() => chosenInView(row)).toBe(true)
    expect(await left()).not.toBe(0)

    // Scrolled by the user, then rendered again without a new choice: it stays.
    await row.evaluate((el) => el.scrollTo({ left: 0, behavior: 'instant' }))
    await press(page, 'render-again')
    await expect(page.locator('#row-choices')).toHaveAttribute(
      'data-renders',
      '1',
    )
    await page.waitForTimeout(100)
    expect(await left()).toBe(0)

    await row.evaluate((el) => {
      const sign = getComputedStyle(el).direction === 'rtl' ? -1 : 1
      el.scrollTo({ left: sign * el.scrollWidth, behavior: 'instant' })
    })
    await press(page, 'choose-first')
    await expect(row.locator('input').first()).toBeChecked()
    await expect.poll(() => chosenInView(row)).toBe(true)
    expect(await page.evaluate(() => window.scrollY)).toBe(top)
  })

test('R-107: a choice set by script is followed after another initScrollRows()', async ({
  page,
}) => {
  const row = page.locator('#group .sf-scroll-row')
  await row
    .locator('input')
    .last()
    .evaluate((el: HTMLInputElement) => {
      el.checked = true
      // Astro's script calls it on every page load.
      document.dispatchEvent(new Event('astro:page-load'))
    })
  await expect.poll(() => chosenInView(row)).toBe(true)
})
