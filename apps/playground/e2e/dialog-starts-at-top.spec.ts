import { expect, test, type Locator, type Page } from '@playwright/test'

// R-216 (SUB-132): a dialog opened again starts at the top. Browsers keep the scroll position of a
// closed dialog's body, and WebKit puts it back some time after the opening. Found in Moneyverse.

test.use({ viewport: { width: 390, height: 420 } })

const body = (dialog: Locator) => dialog.locator('.sf-dialog__body')
const scrolled = (dialog: Locator) =>
  body(dialog).evaluate((element) => Math.round(element.scrollTop))

async function start(page: Page) {
  await page.goto('/test/keyboard-room/')
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
}

async function open(page: Page, id: string) {
  await page.locator(`#open-${id}`).click()
  const dialog = page.locator(`#${id}`)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await dialog.evaluate((element) =>
    Promise.all(element.getAnimations().map((a) => a.finished)),
  )
  return dialog
}

const toTheEnd = async (dialog: Locator) => {
  await body(dialog).evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  expect(await scrolled(dialog)).toBeGreaterThan(100)
}

/** At the top, now and once the browser has had time to put an old position back. */
async function expectAtTop(dialog: Locator) {
  expect(await scrolled(dialog)).toBe(0)
  await dialog.page().waitForTimeout(300)
  expect(await scrolled(dialog)).toBe(0)
}

for (const id of [
  'html-bottom',
  'html-center',
  'html-end',
  'react-bottom',
  'react-center',
  // Its contents are new at each opening (`keepMounted={false}`).
  'react-end',
])
  test(`R-216: ${id} starts at the top when opened again`, async ({ page }) => {
    await start(page)
    const dialog = await open(page, id)
    await toTheEnd(dialog)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveAttribute('data-state', 'closed')
    await open(page, id)
    await expectAtTop(dialog)
  })

test('R-216: also when the browser closed it, and where the page scrolls smoothly', async ({
  page,
}) => {
  await start(page)
  await page.addStyleTag({
    content: '.sf-dialog__body { scroll-behavior: smooth }',
  })
  const dialog = await open(page, 'html-bottom')
  await body(dialog).evaluate((element) =>
    element.scrollTo({ top: element.scrollHeight, behavior: 'instant' }),
  )
  expect(await scrolled(dialog)).toBeGreaterThan(100)
  await dialog.evaluate((element: HTMLDialogElement) => element.close())
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(dialog).toBeHidden()
  await open(page, 'html-bottom')
  await expectAtTop(dialog)
})

test('R-216: it does not move while it closes, and stays there if opened again meanwhile', async ({
  page,
}) => {
  await start(page)
  const dialog = await open(page, 'html-bottom')
  await toTheEnd(dialog)
  const before = await scrolled(dialog)
  const during = await dialog.evaluate(async (element) => {
    const part = element.querySelector('.sf-dialog__body')!
    element.querySelector<HTMLElement>('.sf-dialog__close')!.click()
    await new Promise(requestAnimationFrame)
    const closing = [element.dataset.state, Math.round(part.scrollTop)]
    document.querySelector<HTMLElement>('#open-html-bottom')!.click()
    return closing
  })
  expect(during).toEqual(['closing', before])
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await page.waitForTimeout(400)
  expect(await scrolled(dialog)).toBe(before)
})

test('R-216: a field marked to take focus is scrolled to as it was the first time', async ({
  page,
}) => {
  await start(page)
  const field = page.locator('#bottom-Note')
  await field.evaluate((element) => element.setAttribute('data-autofocus', ''))
  const openings: number[] = []
  for (let i = 0; i < 2; i++) {
    const dialog = await open(page, 'html-bottom')
    await expect(field).toBeFocused()
    await expect(field).toBeInViewport()
    // Past the time in which WebKit puts an old position back.
    await page.waitForTimeout(300)
    openings.push(await scrolled(dialog))
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveAttribute('data-state', 'closed')
  }
  // How far the browser scrolls for focus is its own: WebKit on Linux left a quarter of
  // the field out of view. Going back to the top must not change it.
  expect(openings[0]).toBeGreaterThan(100)
  expect(openings[1]).toBe(openings[0])
})
