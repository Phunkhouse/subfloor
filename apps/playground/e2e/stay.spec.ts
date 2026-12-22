import { expect, test, type Page } from '@playwright/test'

// R-210: a React island that Astro's client router keeps on the page keeps its fields too, beside
// Astro components of the same kind.

async function load(page: Page) {
  await page.clock.setFixedTime(new Date('2026-12-16T10:00:00'))
  await page.goto('/test/stay/one/')
  await expect(
    page.getByRole('region', { name: 'React island' }),
  ).toHaveAttribute('data-hydrated', '')
  await expect(page.locator('[data-enhanced]')).toHaveCount(6)
}

/** Follows the link as a script would, so that nothing scrolls or loses the focus first. */
async function go(page: Page, to: 'one' | 'two') {
  await page
    .locator(`#to-${to}`)
    .evaluate((link: HTMLAnchorElement) => link.click())
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Page ${to}`)
}

const text = (page: Page, id: string) =>
  page.locator(`:has(> #${id}) > div > input[type="text"]`)
const log = (page: Page) => page.locator('#stay-log')

test('R-210: date, time and calendar stay and work after going there and back, and Astro’s are new', async ({
  page,
}) => {
  await load(page)
  await text(page, 'stay-date').fill('12/15/2026')
  await text(page, 'stay-date').blur()
  await expect(log(page)).toHaveText('date 2026-12-15')
  // Marks what is on the page now.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('.sf-date, .sf-time'))
      Object.assign(el, { old: true })
  })
  const old = (id: string) =>
    page
      .locator(`:has(> #${id})`)
      .evaluate((el) => (el as unknown as { old?: boolean }).old === true)

  for (const to of ['two', 'one'] as const) {
    await go(page, to)
    expect(await old('stay-date')).toBe(true)
    expect(await old('astro-date')).toBe(false)
    // Astro's own were started again, each once.
    await expect(page.locator('[data-enhanced]')).toHaveCount(6)
    for (const id of ['astro-date', 'astro-time', 'stay-date', 'stay-time'])
      await expect(text(page, id), id).toHaveCount(1)
    await expect(
      page.locator('#stay-calendar [data-day="2026-12-10"]'),
    ).toHaveCount(1)
    await expect(text(page, 'stay-date')).toHaveValue('12/15/2026')
  }

  await page.locator('#stay-render').click()
  await expect(page.locator('#stay-renders')).toHaveText('1')
  await text(page, 'stay-time').fill('14:37')
  await text(page, 'stay-time').blur()
  await page.locator('#stay-calendar [data-day="2026-12-11"]').click()
  await expect(log(page)).toHaveText(
    'date 2026-12-15, time 14:37, day 2026-12-11',
  )
  // Its picker opens and chooses.
  for (const id of ['stay-date', 'astro-date']) {
    await page.locator(`:has(> #${id}) .sf-date__button`).click()
    await page
      .locator(`:has(> #${id}) .sf-date__ui [data-day="2026-12-22"]`)
      .click()
    await expect(text(page, id)).toHaveValue('12/22/2026')
  }
  await expect(log(page)).toHaveText(/day 2026-12-11, date 2026-12-22$/)
})

test('R-210: leaving with a picker open leaves the page free to scroll', async ({
  page,
}) => {
  await load(page)
  for (const [i, id] of ['astro-date', 'stay-date'].entries()) {
    await page.locator(`:has(> #${id}) .sf-date__button`).click()
    await expect(
      page.locator(`:has(> #${id}) .sf-date__ui [data-day="2026-12-22"]`),
    ).toBeVisible()
    await go(page, i ? 'one' : 'two')
    await page.keyboard.press('Escape')
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).position))
      .toBe('static')
  }
})
