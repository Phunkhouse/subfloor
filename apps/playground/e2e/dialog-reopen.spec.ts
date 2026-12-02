import { expect, test, type Locator, type Page } from '@playwright/test'

// SUB-39 (R-04): a dialog opened again at any point of its closing ends up open, and nothing
// reports it closed. The native `close` event of `dialog.close()` comes a task after closing has
// finished; a reopen in that gap must not be undone by it. Found by Santana with a React Modal
// reopened through `open` right after Escape, with reduced motion.

/** Records the dialog's `sf:open-change` events. */
const record = (dialog: Locator) =>
  dialog.evaluate((el) => {
    const w = window as unknown as { changes: string[] }
    w.changes = []
    el.addEventListener('sf:open-change', (event) => {
      const { open, reason } = (event as CustomEvent).detail
      w.changes.push(reason ? `${open} ${reason}` : String(open))
    })
  })

const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { changes: string[] }).changes)

/** Clicks `opener` (by script, as a parent's handler would) the first time the dialog reaches `state`. */
const reopenAt = (
  dialog: Locator,
  state: 'closing' | 'closed',
  opener: string,
) =>
  dialog.evaluate(
    (el, [state, opener]) => {
      const watch = new MutationObserver(() => {
        if (el.getAttribute('data-state') !== state) return
        watch.disconnect()
        document.querySelector<HTMLElement>(opener)!.click()
      })
      watch.observe(el, { attributeFilter: ['data-state'] })
    },
    [state, opener] as const,
  )

/** Open now, and still open once every late event has had its turn. */
async function expectOpen(dialog: Locator) {
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await dialog.page().waitForTimeout(400)
  await expect(dialog).toHaveAttribute('data-state', 'open')
  expect(
    await dialog.evaluate(
      (el: HTMLDialogElement) => el.open && el.matches(':modal'),
    ),
  ).toBe(true)
}

for (const motion of ['reduce', 'no-preference'] as const) {
  test.describe(`motion: ${motion}`, () => {
    test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: motion }))

    test('SUB-39: opened again the moment closing has finished, it stays open', async ({
      page,
    }) => {
      await page.goto('/modal/')
      const dialog = page.locator('#demo-modal')
      await expect(dialog).toHaveAttribute('data-state', 'closed')
      await page.locator('#open-modal').click()
      await expect(dialog).toHaveAttribute('data-state', 'open')
      await record(dialog)
      await reopenAt(dialog, 'closed', '#open-modal')
      await page.keyboard.press('Escape')
      await expectOpen(dialog)
      expect(await changes(page)).toEqual(['false escape', 'true'])
    })

    test('SUB-39: opened again while it closes, it stays open', async ({
      page,
    }) => {
      await page.goto('/modal/')
      const dialog = page.locator('#demo-modal')
      await expect(dialog).toHaveAttribute('data-state', 'closed')
      await page.locator('#open-modal').click()
      await expect(dialog).toHaveAttribute('data-state', 'open')
      await record(dialog)
      await reopenAt(dialog, 'closing', '#open-modal')
      await page.keyboard.press('Escape')
      await expectOpen(dialog)
      expect(await changes(page)).toEqual(['false escape', 'true'])
    })

    test('SUB-39: a React Modal opened again through open right after Escape stays open', async ({
      page,
    }) => {
      await page.goto('/react/')
      const dialog = page.locator('dialog:has(#react-input)')
      const log = page.locator('#react-log')
      // Hydrated: the button reaches React.
      await expect
        .poll(async () => {
          await page.locator('#react-open-modal').click()
          return dialog.getAttribute('data-state')
        })
        .toBe('open')
      await reopenAt(dialog, 'closed', '#react-open-modal')
      await page.keyboard.press('Escape')
      await expectOpen(dialog)
      // The parent heard Escape once, and nothing closed it after.
      await expect(log).toHaveText('false escape')
    })
  })
}
