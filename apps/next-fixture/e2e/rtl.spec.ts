import { expect, test, type Page } from '@playwright/test'

// SUB-38: `dir="rtl"` on a part of an English page counts after Next.js's CSS build. It turned
// `:dir(rtl)` into a list of right-to-left languages (`:lang(ae)`…), so here the switch slid,
// the segmented row faded and the calendar's arrows pointed the left-to-right way.

/** The x move of an element's (or its pseudo-element's) computed transform. */
const shift = (page: Page, selector: string, pseudo: string | null = null) =>
  page.locator(selector).evaluate((el, pseudo) => {
    const t = getComputedStyle(el, pseudo).transform
    return t === 'none'
      ? { scale: 1, x: 0 }
      : (() => {
          const m = new DOMMatrixReadOnly(t)
          return { scale: m.a, x: m.e }
        })()
  }, pseudo)

test('a checked switch slides to the end of its part of the page', async ({
  page,
}) => {
  await page.goto('/rtl')
  // Its knob's margin, left and right: a logical margin, so on the right when right to left.
  const margins = (id: string) =>
    page.locator(id).evaluate((el) => {
      const s = getComputedStyle(el, '::before')
      return [parseFloat(s.marginLeft), parseFloat(s.marginRight)]
    })
  const [ltrLeft, ltrRight] = await margins('#ltr-switch')
  const [rtlLeft, rtlRight] = await margins('#rtl-switch')
  expect(ltrLeft).toBeGreaterThan(0)
  expect(ltrRight).toBe(0)
  expect(rtlLeft).toBe(0)
  expect(rtlRight).toBeGreaterThan(0)
})

test("a segmented row's fade runs right to left", async ({ page }) => {
  await page.goto('/rtl')
  const mask = await page
    .locator('#rtl .sf-segmented__row')
    .evaluate((el) => getComputedStyle(el).maskImage)
  test.skip(mask === 'none', 'no scroll-driven fade in this browser')
  expect(mask).toContain('to left')
})

test("the calendar's month arrows point the right-to-left way", async ({
  page,
}) => {
  await page.goto('/rtl')
  await expect(page.locator('#rtl .sf-date[data-enhanced]')).toHaveCount(1)
  await page.locator('#rtl .sf-date__button').click()
  const arrow = page.locator('#rtl .sf-calendar__move svg').first()
  await expect(arrow).toBeVisible()
  expect(
    (await shift(page, '#rtl .sf-calendar__move svg >> nth=0')).scale,
  ).toBe(-1)
})
