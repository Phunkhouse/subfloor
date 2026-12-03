import { expect, test, type Page } from '@playwright/test'

// R-97 (SUB-48): a dialog removed while open, as when a route closes Santana's panel. Focus goes
// back only if it was lost: to `returnFocus` when set, else to the opener. Focus the page has put
// somewhere else stays there. The same for a sidepanel beside the page.

async function load(page: Page) {
  await page.goto('/react/')
  await expect(
    page.getByRole('region', { name: 'Removed while open' }),
  ).toHaveAttribute('data-hydrated', '')
}

async function open(page: Page, opener: string) {
  await page.locator(opener).click()
  const dialog = page.locator('#rm-dialog')
  await expect(dialog).toHaveAttribute('data-state', 'open')
  // Focus has moved in.
  await expect
    .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true)
  return dialog
}

const unlocked = (page: Page) =>
  expect(page.locator('html')).not.toHaveAttribute('data-sf-scroll-lock')

for (const { name, opener } of [
  { name: 'a modal', opener: '#rm-open-modal' },
  { name: 'a sidepanel beside the page', opener: '#rm-open-beside' },
]) {
  test(`R-97: ${name} removed while focus is in it gives focus back to its opener`, async ({
    page,
  }) => {
    await load(page)
    await open(page, opener)
    await page.locator('#rm-remove').click()
    await expect(page.locator('#rm-dialog')).toHaveCount(0)
    await expect(page.locator(opener)).toBeFocused()
    await unlocked(page)
  })

  test(`R-97: ${name} removed after the page moved focus leaves focus where the page put it`, async ({
    page,
  }) => {
    await load(page)
    await open(page, opener)
    await page.locator('#rm-remove-moved').click()
    await expect(page.locator('#rm-dialog')).toHaveCount(0)
    await expect(page.locator('#rm-stop')).toBeFocused()
    // And it stays there: nothing takes it back a moment later.
    await page.waitForTimeout(200)
    await expect(page.locator('#rm-stop')).toBeFocused()
    await unlocked(page)
  })
}

test('R-97: removed with returnFocus set, focus goes there', async ({
  page,
}) => {
  await load(page)
  await open(page, '#rm-open-heading')
  await page.locator('#rm-remove').click()
  await expect(page.locator('#rm-dialog')).toHaveCount(0)
  await expect(page.locator('#rm-heading')).toBeFocused()
  await unlocked(page)
})

test('R-97: removed with returnFocus set, after the page moved focus, focus stays', async ({
  page,
}) => {
  await load(page)
  await open(page, '#rm-open-heading')
  await page.locator('#rm-remove-moved').click()
  await expect(page.locator('#rm-dialog')).toHaveCount(0)
  await page.waitForTimeout(200)
  await expect(page.locator('#rm-stop')).toBeFocused()
})

// Closed by the user, then removed by the page while still closing (Santana's route, found on
// 0.8.0): removing cancels the closing transition, and the close used to finish as a normal one,
// taking focus back to the opener from where the page had put it.
// With reduced motion (as in Santana's tests) there is no transition to wait for: the close
// resumes in the very next step, after React has removed the dialog and moved focus on, and before
// React's deferred destroy. That is the order that took focus back on 0.8.0.
for (const { name, opener } of [
  { name: 'a modal', opener: '#rm-open-route' },
  { name: 'a sheet', opener: '#rm-open-route-sheet' },
]) {
  for (const how of ['Escape', 'the close button'] as const) {
    for (const motion of ['with motion', 'with reduced motion'] as const) {
      test(`R-97: ${name} closed by ${how} and removed while closing leaves focus where the page put it (${motion})`, async ({
        page,
      }) => {
        if (motion === 'with reduced motion')
          await page.emulateMedia({ reducedMotion: 'reduce' })
        await load(page)
        const dialog = await open(page, opener)
        if (how === 'Escape') await page.keyboard.press('Escape')
        else await dialog.locator('.sf-dialog__close').click()
        await expect(page.locator('#rm-dialog')).toHaveCount(0)
        await expect(page.locator('#rm-stop')).toBeFocused()
        // Past the end of the closing transition: nothing takes it back.
        await page.waitForTimeout(400)
        await expect(page.locator('#rm-stop')).toBeFocused()
        await unlocked(page)
      })
    }
  }
}

test('R-97: closed by the user and removed while closing, focus lost: it goes to returnFocus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  await open(page, '#rm-open-route-heading')
  await page.keyboard.press('Escape')
  await expect(page.locator('#rm-dialog')).toHaveCount(0)
  await expect(page.locator('#rm-heading')).toBeFocused()
  await page.waitForTimeout(400)
  await expect(page.locator('#rm-heading')).toBeFocused()
})

test('R-97: a dialog a page script removes while it is closing leaves focus where the page put it', async ({
  page,
}) => {
  // Plain HTML, no React and no destroy(): the close finishes on a dialog that left the page.
  await page.goto('/modal/')
  const dialog = page.locator('#demo-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await page.locator('#open-modal').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  // In one step, so the closing is still running: the user's close, then the page removes the
  // dialog and moves focus on.
  const during = await page.evaluate(() => {
    const dialog = document.getElementById('demo-modal')!
    dialog.querySelector<HTMLButtonElement>('.sf-dialog__close')!.click()
    const state = dialog.dataset.state
    const stop = document.createElement('button')
    stop.id = 'script-stop'
    stop.textContent = 'Next'
    document.querySelector('main')!.prepend(stop)
    dialog.remove()
    stop.focus()
    return state
  })
  expect(during).toBe('closing')
  await page.waitForTimeout(900)
  await expect(page.locator('#script-stop')).toBeFocused()
})
