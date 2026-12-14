import { expect, test } from '@playwright/test'

// Disclosure after Next.js's CSS build (R-146 to R-148, R-168, R-169, R-177, R-178); the playground covers the browsers.

test('the summary, its marker and a heading inside survive the CSS build', async ({
  page,
}) => {
  await page.goto('/disclosure')
  const closed = page.locator('#closed')
  const summary = closed.locator('summary')
  await expect(
    summary.getByRole('heading', { level: 2, name: 'Archived accounts 2' }),
  ).toBeVisible()
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  // The browser's own marker is gone; the kit's points to the end of the line, then down.
  expect(await summary.evaluate((el) => getComputedStyle(el).display)).toBe(
    'flex',
  )
  const marker = (id: string) =>
    page.locator(`#${id} summary`).evaluate((el) => {
      const style = getComputedStyle(el, '::before')
      // A side that is set, and not see-through.
      return ['left', 'right', 'top'].map(
        (side) =>
          style.getPropertyValue(`border-${side}-style`) !== 'none' &&
          style.getPropertyValue(`border-${side}-color`) !== 'rgba(0, 0, 0, 0)',
      )
    })
  expect(await marker('closed')).toEqual([true, false, false])
  expect(await marker('rtl')).toEqual([false, true, false])
  expect(await marker('open')).toEqual([false, false, true])
  // At the end of the row: after the title, pointing down, then up (R-168).
  const end = page.locator('#end summary')
  const sides = () =>
    end.evaluate((el) => {
      const style = getComputedStyle(el, '::before')
      return ['top', 'bottom'].map(
        (side) =>
          style.getPropertyValue(`border-${side}-style`) !== 'none' &&
          parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0,
      )
    })
  expect(
    await end.evaluate((el) => getComputedStyle(el, '::before').order),
  ).toBe('1')
  expect(await sides()).toEqual([true, false])
  await end.click()
  await expect(page.locator('#end')).toHaveJSProperty('open', true)
  expect(await sides()).toEqual([false, true])
  // Your own summary: a row that wraps, the heading inside, the look in the button's style (R-169).
  const own = page.locator('#own summary')
  expect(
    await own
      .locator('.sf-disclosure__content')
      .evaluate((el) => [
        getComputedStyle(el).display,
        getComputedStyle(el).flexWrap,
      ]),
  ).toEqual(['flex', 'wrap'])
  await expect(
    own.getByRole('heading', { level: 2, name: 'Interview' }),
  ).toBeVisible()
  expect(
    await own
      .locator('.sf-button')
      .evaluate((el) => getComputedStyle(el).display),
  ).not.toBe('inline')
  await own.press('Enter')
  await expect(page.locator('#own')).toHaveJSProperty('open', true)
  await summary.click()
  await expect(closed).toHaveJSProperty('open', true)
  await expect(closed.getByText('Shop, Old studio.')).toBeVisible()
})

test('R-177, R-178: your own marker is turned after the CSS build, also right to left on an English page; the hover token survives', async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/disclosure')
  // Where the chevron `M4 6l4 4 4-4` points: its tip, the middle of the path, from its two ends.
  const pointing = (id: string) =>
    page.locator(`#${id} .sf-disclosure__marker`).evaluate((el) => {
      const path = el.querySelector('path')!
      const length = path.getTotalLength()
      const matrix = path.getScreenCTM()!
      const at = (d: number) => path.getPointAtLength(d).matrixTransform(matrix)
      const [a, tip, b] = [at(0), at(length / 2), at(length)]
      const dx = tip.x - (a.x + b.x) / 2
      const dy = tip.y - (a.y + b.y) / 2
      if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left'
      return dy > 0 ? 'down' : 'up'
    })
  expect(await pointing('chevron')).toBe('right')
  expect(await pointing('chevron-rtl')).toBe('left')
  expect(await pointing('chevron-end')).toBe('down')
  await page.locator('#chevron-end summary').click()
  expect(await pointing('chevron-end')).toBe('up')
  expect(
    await page
      .locator('#chevron summary')
      .evaluate((el) => getComputedStyle(el, '::before').content),
  ).toBe('none')
  if (info.project.name.startsWith('mobile-')) return
  await page.locator('#chevron-end summary').hover()
  expect(
    await page
      .locator('#chevron-end summary')
      .evaluate((el) => getComputedStyle(el).backgroundColor),
  ).toBe('rgba(0, 0, 0, 0)')
})
