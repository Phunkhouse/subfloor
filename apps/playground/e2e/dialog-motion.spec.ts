import { expect, test, type Page } from '@playwright/test'

// SUB-42: `--sf-dialog-enter-from` sets where a centred modal comes from as it fades in; `none`
// fades only, as a full-screen modal wants. Sidepanels and sheets keep their slide from the edge.

/** Slows the opening down to a straight 4s, so a moment of it can be read. */
const slow = (page: Page) =>
  page.evaluate(() => {
    document.documentElement.style.setProperty('--sf-duration-enter', '4s')
    document.documentElement.style.setProperty('--sf-ease-enter', 'linear')
  })

/** A moment after opening: how far it is moved from its place, and how opaque it is. */
const moment = async (page: Page, id: string) => {
  await page.waitForTimeout(300)
  return page.locator(`#${id}`).evaluate((el) => {
    const style = getComputedStyle(el)
    const m = new DOMMatrixReadOnly(
      style.transform === 'none' ? undefined : style.transform,
    )
    return { x: m.e, y: m.f, opacity: Number(style.opacity) }
  })
}

test('SUB-42: by default a modal slides up a little as it fades in', async ({
  page,
}) => {
  await page.goto('/modal/')
  await expect(page.locator('#demo-modal')).toHaveAttribute(
    'data-state',
    'closed',
  )
  await slow(page)
  await page.locator('#open-modal').click()
  const at = await moment(page, 'demo-modal')
  expect(at.y).toBeGreaterThan(0)
  expect(at.y).toBeLessThanOrEqual(8)
  expect(at.opacity).toBeLessThan(1)
})

test('SUB-42: with --sf-dialog-enter-from: none it only fades', async ({
  page,
}) => {
  await page.goto('/modal/')
  const dialog = page.locator('#demo-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await slow(page)
  await dialog.evaluate((el) =>
    el.style.setProperty('--sf-dialog-enter-from', 'none'),
  )
  await page.locator('#open-modal').click()
  const at = await moment(page, 'demo-modal')
  expect([at.x, at.y]).toEqual([0, 0])
  expect(at.opacity).toBeLessThan(1)

  // Closing too: it fades without moving.
  await page.evaluate(() =>
    document.documentElement.style.setProperty('--sf-duration-exit', '4s'),
  )
  // Once it has finished opening.
  await expect
    .poll(() =>
      dialog.evaluate((el) =>
        el.getAnimations().every((a) => a.playState === 'finished'),
      ),
    )
    .toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closing')
  // Polled: headless WebKit on Linux can start the transition late, when frames come late.
  await expect
    .poll(async () => (await moment(page, 'demo-modal')).opacity)
    .toBeLessThan(1)
  await expect(dialog).toHaveAttribute('data-state', 'closing')
  const closing = await moment(page, 'demo-modal')
  expect([closing.x, closing.y]).toEqual([0, 0])
})

test('SUB-42: a sidepanel keeps its slide from the edge, whatever the token says', async ({
  page,
}) => {
  await page.goto('/sidepanel/')
  await expect(page.locator('#sidepanel-end')).toHaveAttribute(
    'data-state',
    'closed',
  )
  await slow(page)
  await page.evaluate(() =>
    document.documentElement.style.setProperty(
      '--sf-dialog-enter-from',
      'none',
    ),
  )
  await page.locator('#open-sidepanel-end').click()
  const at = await moment(page, 'sidepanel-end')
  expect(at.x).toBeGreaterThan(50)
})
