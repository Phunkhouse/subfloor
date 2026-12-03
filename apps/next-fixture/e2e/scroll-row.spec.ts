import { expect, test, type Page } from '@playwright/test'

// ScrollRow in a server component (R-106, R-107): the fade survives Next.js's CSS build, also right
// to left, and the row starts at its current item once the core runs.

const fadeEnd = (page: Page, id: string) =>
  page
    .locator(`#${id}`)
    .evaluate((el) =>
      parseFloat(
        getComputedStyle(el).getPropertyValue('--sf-scroll-row-fade-end'),
      ),
    )

test("the fade survives Next.js's CSS build, also right to left", async ({
  page,
}) => {
  await page.goto('/scroll-row')
  const mask = await page
    .locator('#chips')
    .evaluate((el) => getComputedStyle(el).maskImage)
  test.skip(mask === 'none', 'no scroll-driven fade in this browser')
  // Scrolled back to the start: the far end has more.
  for (const id of ['chips', 'rtl-chips'])
    await page.locator(`#${id}`).evaluate((el) => {
      el.scrollLeft = 0
    })
  await expect.poll(() => fadeEnd(page, 'chips')).toBeGreaterThan(0)
  await expect.poll(() => fadeEnd(page, 'rtl-chips')).toBeGreaterThan(0)
  expect(mask).toContain('to right')
  expect(
    await page
      .locator('#rtl-chips')
      .evaluate((el) => getComputedStyle(el).maskImage),
  ).toContain('to left')
})

test('R-107: it starts at its current item, and the page does not move', async ({
  page,
}) => {
  await page.goto('/scroll-row')
  for (const id of ['chips', 'rtl-chips']) {
    const row = page.locator(`#${id}`)
    await expect(row).toHaveAttribute('data-dir')
    await expect
      .poll(() =>
        row.evaluate((el) => {
          const outer = el.getBoundingClientRect()
          const inner = el
            .querySelector('[aria-pressed="true"]')!
            .getBoundingClientRect()
          return inner.left >= outer.left - 1 && inner.right <= outer.right + 1
        }),
      )
      .toBe(true)
    // Buttons in it: never a Tab stop itself (R-108).
    await expect(row).toHaveAttribute('tabindex', '-1')
  }
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})
