import { expect, test, type Page } from '@playwright/test'

// R-23 (SUB-114, COR-006): with more than one modal dialog open, a snackbar goes into the one on top,
// whichever comes first in the HTML.

type Calls = Record<
  'openDialog' | 'closeDialog' | 'showUndo',
  (id?: string) => void
>

const call = (page: Page, name: keyof Calls, id?: string) =>
  page.evaluate(
    ([name, id]) =>
      (window as unknown as Calls)[name as keyof Calls](id ?? undefined),
    [name, id] as const,
  )

const undo = (page: Page) =>
  page.locator('.sf-snackbar[data-state="open"] .sf-snackbar__action')

/** The id of the dialog the snackbar is in, or `body`. */
const place = (page: Page) =>
  page
    .locator('.sf-snackbar[data-state="open"]')
    .evaluate((el) => el.parentElement!.id || el.parentElement!.localName)

/** Its action takes focus and one click runs it once. */
async function expectUsable(page: Page, presses: number) {
  await undo(page).focus()
  await expect(undo(page)).toBeFocused()
  await undo(page).click()
  await expect(page.locator('#undo-count')).toHaveText(String(presses))
}

test.beforeEach(async ({ page }) => {
  await page.goto('/test/two-dialogs/')
  await page.waitForFunction(() => 'showUndo' in window)
})

for (const [under, top] of [
  ['first', 'second'],
  ['second', 'first'],
  ['plain-first', 'plain-second'],
  ['plain-second', 'plain-first'],
  ['second', 'plain-first'],
  ['plain-first', 'second'],
] as const) {
  test(`R-23: ${top} opened over ${under}: a snackbar shown after goes into the top one`, async ({
    page,
  }) => {
    await call(page, 'openDialog', under)
    await call(page, 'openDialog', top)
    await call(page, 'showUndo')
    expect(await place(page)).toBe(top)
    await expectUsable(page, 1)

    await call(page, 'closeDialog', top)
    await expect.poll(() => place(page)).toBe(under)
    await expect(page.locator(`#${top}`)).toBeHidden()
    await expectUsable(page, 2)

    await call(page, 'closeDialog', under)
    await expect.poll(() => place(page)).toBe('body')
    await expect(page.locator(`#${under}`)).toBeHidden()
    await expectUsable(page, 3)
  })
}

for (const [under, top] of [
  ['first', 'second'],
  ['second', 'first'],
] as const)
  test(`R-23: ${top} opened over ${under}: a snackbar already shown follows`, async ({
    page,
  }) => {
    await call(page, 'openDialog', under)
    await call(page, 'showUndo')
    expect(await place(page)).toBe(under)
    await call(page, 'openDialog', top)
    await expect.poll(() => place(page)).toBe(top)
    await expectUsable(page, 1)
  })

test('R-23: a dialog closed and opened again is the top one', async ({
  page,
}) => {
  await call(page, 'openDialog', 'first')
  await call(page, 'openDialog', 'second')
  await call(page, 'closeDialog', 'first')
  await expect(page.locator('#first')).toBeHidden()
  await call(page, 'openDialog', 'first')
  await call(page, 'showUndo')
  expect(await place(page)).toBe('first')
  await expectUsable(page, 1)
})

test('R-23: three open: it ends up in the next one down as the top one closes', async ({
  page,
}) => {
  await call(page, 'openDialog', 'third')
  await call(page, 'openDialog', 'first')
  await call(page, 'openDialog', 'second')
  await call(page, 'showUndo')
  expect(await place(page)).toBe('second')
  await call(page, 'closeDialog', 'second')
  await expect(page.locator('#second')).toBeHidden()
  await expect.poll(() => place(page)).toBe('first')
  await expectUsable(page, 1)
})

test('R-23: right after the top one of three closes, in the same task as it opened', async ({
  page,
}) => {
  // WebKit's hit testing still gave an old answer at this moment.
  await page.evaluate(() => {
    const calls = window as unknown as Calls
    for (const id of ['third', 'first', 'second']) calls.openDialog(id)
    calls.showUndo()
    calls.closeDialog('second')
  })
  await expect(page.locator('#second')).toBeHidden()
  await expect.poll(() => place(page)).toBe('first')
  await expectUsable(page, 1)
})

for (const [under, top] of [
  ['plain-first', 'plain-second'],
  ['plain-second', 'plain-first'],
] as const)
  test(`R-23: ${top} opened over ${under} before the script ran`, async ({
    page,
  }) => {
    // Opened as soon as both are in the page: module scripts run after that.
    await page.addInitScript(
      ([under, top]) => {
        const watch = new MutationObserver(() => {
          const get = (id: string) =>
            document.getElementById(id) as HTMLDialogElement | null
          if (!get(under) || !get(top)) return
          watch.disconnect()
          get(under)!.showModal()
          get(top)!.showModal()
        })
        watch.observe(document, { childList: true, subtree: true })
      },
      [under, top] as const,
    )
    await page.goto('/test/two-dialogs/')
    await page.waitForFunction(() => 'showUndo' in window)
    await expect(page.locator(`#${top}`)).toBeVisible()
    await call(page, 'showUndo')
    expect(await place(page)).toBe(top)
    await expectUsable(page, 1)
  })
