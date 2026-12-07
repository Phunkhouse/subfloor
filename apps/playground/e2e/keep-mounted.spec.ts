import { expect, test, type Page } from '@playwright/test'

// A React dialog's contents only while open (SUB-58): R-126 in docs/SPEC.md. R-127 (opened before
// React hydrates) is in early-open.spec.ts and apps/next-fixture.

async function load(page: Page) {
  await page.goto('/react/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

test('R-126: closed, the body and footer are not in the page, nor in the HTML; the header is', async ({
  page,
}) => {
  const html = await (await page.request.get('/react/')).text()
  expect(html).not.toContain('Here only while the modal is open.')
  // By default a closed dialog keeps its contents.
  expect(html).toContain('Controlled with useState.')

  await load(page)
  const dialog = page.locator('#react-lazy-modal')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-lazy-text')).toHaveCount(0)
  await expect(dialog.locator('.sf-dialog__footer')).toHaveCount(0)
  await expect(dialog.locator('.sf-dialog__title')).toHaveText(
    'Fresh each time',
  )
  await expect(page.locator('#react-lazy-panel-text')).toHaveCount(0)
  // The default is unchanged: a closed dialog's contents stay, hidden.
  await expect(page.locator('#react-input')).toBeAttached()
  await expect(page.locator('#react-input')).toBeHidden()
})

test('R-126: open, the contents are there and take focus; they stay until it has closed', async ({
  page,
}) => {
  await load(page)
  const dialog = page.locator('#react-lazy-modal')
  // Whether the text is on the page when the closing starts and when the core says it has closed.
  await dialog.evaluate((el) => {
    const seen: string[] = []
    ;(window as unknown as { seen: string[] }).seen = seen
    const has = () => String(!!document.getElementById('react-lazy-text'))
    el.addEventListener('sf:open-change', (event) => {
      if (!(event as CustomEvent<{ open: boolean }>).detail.open)
        seen.push(`closing ${has()}`)
    })
    el.addEventListener('sf:closed', () => seen.push(`closed ${has()}`))
  })
  await page.locator('#react-open-lazy').click()
  await expect(dialog).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#react-lazy-text')).toBeVisible()
  await expect(page.locator('#react-lazy-done')).toBeVisible()
  // Starting focus lands in the contents, which were there when it opened (R-83).
  expect(
    await dialog.evaluate((el) => el.contains(document.activeElement)),
  ).toBe(true)

  await page.locator('#react-lazy-input').fill('typed')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-lazy-text')).toHaveCount(0)
  expect(
    await page.evaluate(() => (window as unknown as { seen: string[] }).seen),
  ).toEqual(['closing true', 'closed true'])

  // Reopened, it starts fresh.
  await page.locator('#react-open-lazy').click()
  await expect(page.locator('#react-lazy-input')).toHaveValue('')
  // Closed from state, the contents go too.
  await page.locator('#react-lazy-done').click()
  await expect(dialog).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-lazy-text')).toHaveCount(0)
})

test('R-126: an uncontrolled sidepanel opened by a commandfor button', async ({
  page,
}) => {
  await load(page)
  const panel = page.locator('#react-lazy-panel')
  await page.locator('#react-open-lazy-panel').click()
  await expect(panel).toHaveAttribute('data-state', 'open')
  await expect(page.locator('#react-lazy-panel-text')).toBeVisible()
  await panel.getByRole('button', { name: 'Close' }).click()
  await expect(panel).toHaveAttribute('data-state', 'closed')
  await expect(page.locator('#react-lazy-panel-text')).toHaveCount(0)
})
