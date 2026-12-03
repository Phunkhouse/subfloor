import { expect, test, type Locator, type Page } from '@playwright/test'

// R-98 (SUB-50): focus rings after keys only. After a press (mouse, touch), the kit's parts show
// no ring, also where WebKit (iOS Safari) counts a focus moved by script as `:focus-visible`;
// after a key every ring shows. Found by Santana on iOS Safari (SAN-40).

/** Whether the element draws a focus ring now (an outline, the kit's or the browser's). */
const ring = (element: Locator) =>
  element.evaluate((el) => {
    const style = getComputedStyle(el)
    return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
  })

const input = (page: Page) =>
  page.evaluate(() => document.documentElement.dataset.sfInput ?? null)

/** A press as the project's own input would make it: a tap on a phone, a click elsewhere. */
async function press(page: Page, target: Locator, touch: boolean) {
  if (touch) await target.tap()
  else await target.click()
}

const isTouch = (name: string) => name.startsWith('mobile')

test.describe('on a phone, touch', () => {
  test.use({ hasTouch: true })

  test('R-98: a tap marks the page as pointer input', async ({
    page,
  }, info) => {
    test.skip(!isTouch(info.project.name), 'phones only')
    await page.goto('/modal/')
    await expect(page.locator('#demo-modal')).toHaveAttribute(
      'data-state',
      'closed',
    )
    await press(page, page.locator('#open-modal'), true)
    await expect(page.locator('#demo-modal')).toHaveAttribute(
      'data-state',
      'open',
    )
    expect(await input(page)).toBe('pointer')
  })
})

test('R-98: a modal opened by a press shows no ring on its first control; a key brings it back', async ({
  page,
  browserName,
}, info) => {
  await page.goto('/modal/')
  const dialog = page.locator('#demo-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await press(page, page.locator('#open-modal'), isTouch(info.project.name))
  await expect(dialog).toHaveAttribute('data-state', 'open')
  const close = dialog.locator('.sf-dialog__close')
  await expect(close).toBeFocused()
  expect(await input(page)).toBe('pointer')
  expect(await ring(close)).toBe(false)

  // A key: rings again, on the same part. WebKit's Tab skips buttons; Option+Tab reaches them.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
  await page.keyboard.press(tab)
  await page.keyboard.press(
    browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab',
  )
  await expect(close).toBeFocused()
  expect(await input(page)).toBe('keyboard')
  expect(await ring(close)).toBe(true)
})

test('R-98: a modal opened by keyboard shows the ring on its first control', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#demo-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await page.locator('#open-modal').focus()
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  const close = dialog.locator('.sf-dialog__close')
  await expect(close).toBeFocused()
  expect(await input(page)).toBe('keyboard')
  expect(await ring(close)).toBe(true)
})

test("R-98: a snackbar's close button, focused after a pressed then: 'stay' action, shows no ring", async ({
  page,
}, info) => {
  await page.goto('/snackbar/')
  // The demo's script is loaded once the modal has its behaviour.
  await page.waitForFunction(
    () => !!document.querySelector('#snackbar-modal[data-state]'),
  )
  await press(
    page,
    page.locator('#snackbar-undo-stays'),
    isTouch(info.project.name),
  )
  const snackbar = page.locator('.sf-snackbar').last()
  const action = snackbar.locator('.sf-snackbar__action')
  await expect(action).toBeVisible()
  await press(page, action, isTouch(info.project.name))
  const close = snackbar.locator('.sf-snackbar__close')
  await expect(close).toBeFocused()
  expect(await ring(close)).toBe(false)
})

test('R-98: a menu opened by a press shows no ring or focus highlight on its first item', async ({
  page,
}, info) => {
  await page.goto('/popover/')
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-sf-popover], [data-sf-menu]')].every(
      (el) => el.hasAttribute('data-state'),
    ),
  )
  const trigger = page.locator('#actions-menu-trigger')
  const menu = page.locator('#actions-menu')
  await expect(menu).toHaveAttribute('data-state', 'closed')
  await press(page, trigger, isTouch(info.project.name))
  await expect(menu).toHaveAttribute('data-state', 'open')
  const item = menu.locator('.sf-menu__item').first()
  await expect(item).toBeFocused()
  expect(await ring(item)).toBe(false)
  // No focus background either: the same as an item that is not focused.
  const [focused, other] = await menu
    .locator('.sf-menu__item')
    .evaluateAll((items) =>
      items.slice(0, 2).map((el) => getComputedStyle(el).backgroundColor),
    )
  expect(focused).toBe(other)

  // A key: the highlight and ring follow the keyboard again.
  await page.keyboard.press('ArrowDown')
  const second = menu.locator('.sf-menu__item').nth(1)
  await expect(second).toBeFocused()
  expect(await input(page)).toBe('keyboard')
  expect(await ring(second)).toBe(true)
})

test('R-98: a text field keeps its ring after a press', async ({
  page,
}, info) => {
  await page.goto('/form-fields/')
  const field = page.locator('#name')
  await press(page, field, isTouch(info.project.name))
  await expect(field).toBeFocused()
  expect(await input(page)).toBe('pointer')
  expect(await ring(field)).toBe(true)
})

test('R-98: typing in a text field does not count as keyboard input', async ({
  page,
}, info) => {
  await page.goto('/form-fields/')
  const field = page.locator('#name')
  await press(page, field, isTouch(info.project.name))
  await page.keyboard.type('Ada ')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Home')
  expect(await input(page)).toBe('pointer')
})
