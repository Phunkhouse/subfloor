import { expect, test } from '@playwright/test'

// R-135: a project's wrapper that forwards optional slots (`<slot name="icon" slot="icon" />`)
// makes Astro report them as present even when empty. Banner, Tag and EmptyState draw a part's box
// only when the slot has something in it.

const parts = {
  banner: ['__icon', '__body', '__action'],
  tag: ['__icon'],
  empty: ['__art', '__body', '__action'],
} as const

const block = { banner: 'sf-banner', tag: 'sf-tag', empty: 'sf-empty-state' }

test.beforeEach(async ({ page }) => {
  await page.goto('/test/empty-slots/')
})

for (const [id, names] of Object.entries(parts)) {
  const root = block[id as keyof typeof block]

  test(`${root}: empty forwarded slots draw no box`, async ({ page }) => {
    const el = page.locator(`#empty-${id}`)
    await expect(el).toBeVisible()
    for (const name of names)
      await expect(el.locator(`.${root}${name}`), name).toHaveCount(0)
  })

  test(`${root}: forwarded slots with something in them draw their box`, async ({
    page,
  }) => {
    const el = page.locator(`#full-${id}`)
    for (const name of names) {
      const part = el.locator(`.${root}${name}`)
      await expect(part, name).toHaveCount(1)
      // Its contents: words, or an svg, which has none.
      const filled = await part.evaluate(
        (el) => el.children.length > 0 || el.textContent!.trim() !== '',
      )
      expect(filled, name).toBe(true)
    }
  })
}

test('the forwarded action is a working link', async ({ page }) => {
  await expect(
    page.locator('#full-banner').getByRole('link', { name: 'Open it' }),
  ).toBeVisible()
  await expect(
    page.locator('#full-empty').getByRole('link', { name: 'Clear the search' }),
  ).toBeVisible()
})

test('sf-file: a forwarded icon is drawn only with something in it (R-228)', async ({
  page,
}) => {
  const icon = (id: string) =>
    page.locator(`.sf-file:has(> #${id}) .sf-file__icon`)
  await expect(page.locator('#empty-file')).toBeAttached()
  await expect(icon('empty-file')).toHaveCount(0)
  await expect(icon('full-file').locator('svg')).toHaveCount(1)
})
