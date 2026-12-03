import { expect, test, type Page } from '@playwright/test'

// R-101 (SUB-26): a Snackbar action that can be disabled while its work runs. `aria-disabled`,
// not `disabled`, so a focused action keeps focus; presses do nothing meanwhile.

const snackbar = (page: Page) => page.locator('.sf-snackbar[data-state="open"]')

async function load(page: Page) {
  await page.goto('/snackbar/')
  await page.waitForFunction(
    () => !!document.querySelector('#snackbar-modal[data-state]'),
  )
}

test('R-101: plain script: disabled while it works, it keeps focus and ignores presses', async ({
  page,
}) => {
  await load(page)
  await page.locator('#snackbar-retry').click()
  const action = snackbar(page).getByRole('button', { name: 'Retry' })
  await expect(action).toBeVisible()
  await expect(action).not.toHaveAttribute('aria-disabled')

  await action.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#retry-log')).toHaveText('1')
  await expect(action).toHaveAttribute('aria-disabled', 'true')
  expect(
    await action.evaluate((el) => (el as HTMLButtonElement).disabled),
  ).toBe(false)
  await expect(action).toBeFocused()
  await expect(snackbar(page).locator('.sf-snackbar__message')).toHaveText(
    'Trying again…',
  )

  // Enter, Space and a click do nothing while disabled.
  await page.keyboard.press('Enter')
  await page.keyboard.press('Space')
  await expect(action).toBeFocused()
  // force: Playwright waits for an aria-disabled button to become enabled. A click in Safari never
  // focuses a button and takes focus from where it was, disabled or not: focus it again after.
  await action.click({ force: true })
  await page.waitForTimeout(100)
  await expect(page.locator('#retry-log')).toHaveText('1')
  await action.focus()
  await expect(snackbar(page)).toHaveCount(1)
  // It looks disabled.
  expect(
    await action.evaluate((el) => Number(getComputedStyle(el).opacity)),
  ).toBeLessThan(1)

  // The work ends (a script click, so focus stays where it is): it works again.
  await page.locator('#snackbar-retry-finish').evaluate((el) => {
    ;(el as HTMLButtonElement).click()
  })
  await expect(action).not.toHaveAttribute('aria-disabled')
  await expect(action).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#retry-log')).toHaveText('2')
})

test('R-101: React: a disabled action runs neither onClick nor then; enabled, it does', async ({
  page,
}) => {
  await load(page)
  await expect
    .poll(async () => {
      await page.locator('#react-snackbar-saving').click()
      return snackbar(page).count()
    })
    .toBe(1)
  const undo = snackbar(page).getByRole('button', { name: 'Undo' })
  await expect(undo).toHaveAttribute('aria-disabled', 'true')

  // A click first: in Safari it takes focus away from where it was (see the test above).
  await undo.click({ force: true })
  await undo.focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(100)
  // then: 'close' did not run, and neither did onClick.
  await expect(snackbar(page)).toHaveCount(1)
  await expect(page.locator('#react-saving-log')).toHaveText('none')
  await expect(undo).toBeFocused()

  // Saved: the prop changes on the snackbar already shown.
  await page.locator('#react-snackbar-saved').evaluate((el) => {
    ;(el as HTMLButtonElement).click()
  })
  await expect(undo).not.toHaveAttribute('aria-disabled')
  await expect(snackbar(page).locator('.sf-snackbar__message')).toHaveText(
    'Saved.',
  )
  await expect(undo).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(snackbar(page)).toHaveCount(0)
  await expect(page.locator('#react-saving-log')).toHaveText('undone, action')
})
