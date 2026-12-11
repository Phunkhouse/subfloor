import { expect, test, type Locator, type Page } from '@playwright/test'

// Disclosure: requirements R-146 to R-149, R-168 and R-169 in docs/SPEC.md (Next.js's CSS build and presses before
// React hydrates in apps/next-fixture).

async function load(page: Page) {
  await page.goto('/disclosure/')
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const summary = (page: Page, id: string) => page.locator(`#${id} > summary`)

const isOpen = (page: Page, id: string, open: boolean) =>
  expect(page.locator(`#${id}`)).toHaveJSProperty('open', open)

/** Which sides of the marker's triangle are drawn: the one it points from is coloured. */
const marker = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = getComputedStyle(el, '::before')
    // A side that is set, and not see-through.
    const drawn = (side: 'Left' | 'Right' | 'Top') =>
      style.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none' &&
      style.getPropertyValue(`border-${side.toLowerCase()}-color`) !==
        'rgba(0, 0, 0, 0)'
    return { left: drawn('Left'), right: drawn('Right'), top: drawn('Top') }
  })

test('R-146: a press opens and closes it; the contents show only while open', async ({
  page,
}) => {
  await load(page)
  const body = page.locator('#d-basic .sf-disclosure__body')
  await expect(body).toBeHidden()
  await summary(page, 'd-basic').click()
  await isOpen(page, 'd-basic', true)
  await expect(body).toBeVisible()
  await expect(body.getByRole('listitem')).toHaveCount(2)
  await summary(page, 'd-basic').click()
  await isOpen(page, 'd-basic', false)
  await expect(body).toBeHidden()
})

test('R-146: Enter and Space open and close it', async ({ page }) => {
  await load(page)
  await summary(page, 'd-basic').focus()
  await page.keyboard.press('Enter')
  await isOpen(page, 'd-basic', true)
  await page.keyboard.press('Space')
  await isOpen(page, 'd-basic', false)
})

test('R-146: the title and the count name it; an open one starts open', async ({
  page,
}) => {
  await load(page)
  await expect(summary(page, 'd-basic')).toHaveText('Archived accounts 2')
  await expect(page.locator('#d-basic .sf-count')).toHaveText('2')
  await isOpen(page, 'd-heading', true)
})

test('R-146: with the same name, one opens at a time', async ({ page }) => {
  await load(page)
  await summary(page, 'd-faq-1').click()
  await isOpen(page, 'd-faq-1', true)
  await summary(page, 'd-faq-2').click()
  await isOpen(page, 'd-faq-2', true)
  await isOpen(page, 'd-faq-1', false)
  await isOpen(page, 'd-faq-3', false)
})

test('R-147: the summary is a touch target tall; the browser marker is replaced', async ({
  page,
}) => {
  await load(page)
  for (const id of ['d-basic', 'd-heading', 'd-faq-1', 'd-rtl']) {
    const box = (await summary(page, id).boundingBox())!
    expect(box.height, id).toBeGreaterThanOrEqual(44)
  }
  const style = await summary(page, 'd-basic').evaluate((el) => ({
    display: getComputedStyle(el).display,
    list: getComputedStyle(el).listStyleType,
  }))
  expect(style).toEqual({ display: 'flex', list: 'none' })
})

test('R-147: the marker points to the end of the line while closed, down while open, also right to left', async ({
  page,
}) => {
  await load(page)
  expect(await marker(summary(page, 'd-basic'))).toEqual({
    left: true,
    right: false,
    top: false,
  })
  expect(await marker(summary(page, 'd-rtl'))).toEqual({
    left: false,
    right: true,
    top: false,
  })
  expect(await marker(summary(page, 'd-heading'))).toEqual({
    left: false,
    right: false,
    top: true,
  })
  // Before the title: at the left, and at the right right to left.
  const left = async (locator: Locator) => (await locator.boundingBox())!.x
  expect(await left(summary(page, 'd-rtl'))).toBeLessThan(
    await left(page.locator('#d-rtl .sf-count')),
  )
  await summary(page, 'd-rtl').click()
  expect(await marker(summary(page, 'd-rtl'))).toEqual({
    left: false,
    right: false,
    top: true,
  })
})

/** Which of the marker's top and bottom sides are drawn: down is the top, up the bottom. */
const pointing = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = getComputedStyle(el, '::before')
    const drawn = (side: 'top' | 'bottom') =>
      style.getPropertyValue(`border-${side}-style`) !== 'none' &&
      parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
      style.getPropertyValue(`border-${side}-color`) !== 'rgba(0, 0, 0, 0)'
    if (drawn('top') && !drawn('bottom')) return 'down'
    if (drawn('bottom') && !drawn('top')) return 'up'
    return 'neither'
  })

/** Where the title and the marker sit in the summary: px from its start and end edges. */
const placed = (locator: Locator) =>
  locator.evaluate((el) => {
    const style = getComputedStyle(el)
    const marker = getComputedStyle(el, '::before')
    const rtl = style.direction === 'rtl'
    const box = el.getBoundingClientRect()
    const title = el
      .querySelector('.sf-disclosure__title')!
      .getBoundingClientRect()
    const padding = parseFloat(style.paddingLeft)
    // The marker's room after the title: its auto margin, then its own width.
    const room =
      parseFloat(rtl ? marker.marginRight : marker.marginLeft) +
      parseFloat(marker.borderLeftWidth) +
      parseFloat(marker.borderRightWidth)
    const gap = parseFloat(style.columnGap)
    return {
      // The title from the row's start edge, past the padding.
      titleFromStart: rtl
        ? box.right - padding - title.right
        : title.left - box.left - padding,
      // The marker's end edge from the row's end edge, past the padding.
      markerFromEnd: rtl
        ? title.left - gap - room - (box.left + padding)
        : box.right - padding - (title.right + gap + room),
    }
  })

for (const [id, dir] of [
  ['d-end', 'ltr'],
  ['d-end-rtl', 'rtl'],
  ['react-disclosure-end', 'ltr'],
] as const) {
  test(`R-168: with marker="end" the marker is at the row's end, down while closed and up while open (${id})`, async ({
    page,
  }) => {
    await load(page)
    const row = summary(page, id)
    await expect(page.locator(`#${id}`)).toHaveAttribute('data-marker', 'end')
    const where = await placed(row)
    // Nothing before the title; the marker ends at the row's end edge.
    expect(Math.abs(where.titleFromStart), `${dir}: title`).toBeLessThan(0.5)
    expect(Math.abs(where.markerFromEnd), `${dir}: marker`).toBeLessThan(1)
    expect(await pointing(row)).toBe('down')
    expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    const title = page.locator(`#${id} .sf-disclosure__title`)
    const before = (await title.boundingBox())!.x
    await row.click()
    await isOpen(page, id, true)
    expect(await pointing(row)).toBe('up')
    // The title stays put, and the marker at the end.
    expect(Math.abs((await title.boundingBox())!.x - before)).toBeLessThan(0.5)
    expect(Math.abs((await placed(row)).markerFromEnd)).toBeLessThan(1)
    await row.click()
    await isOpen(page, id, false)
    expect(await pointing(row)).toBe('down')
  })
}

test('R-168: an open one with marker="end" points up; one without keeps its marker before the title', async ({
  page,
}) => {
  await load(page)
  expect(await pointing(summary(page, 'd-end-open'))).toBe('up')
  expect(await page.locator('#d-basic').getAttribute('data-marker')).toBeNull()
  expect(await marker(summary(page, 'd-basic'))).toEqual({
    left: true,
    right: false,
    top: false,
  })
})

test('R-168: the marker at the end shows in forced colours', async ({
  page,
}, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  expect(await pointing(summary(page, 'd-end'))).toBe('down')
  expect(await pointing(summary(page, 'd-end-open'))).toBe('up')
})

test('R-169: your own summary names the one button that opens it, its heading in the outline', async ({
  page,
}) => {
  await load(page)
  const row = summary(page, 'd-own')
  await expect(row).toHaveText(/Interview\s*since 3 December\s*Change phase/)
  await expect(
    row.getByRole('heading', { level: 4, name: 'Interview' }),
  ).toBeVisible()
  await expect(page.locator('#d-own .sf-disclosure__content')).toHaveCount(1)
  // Nothing inside it is pressed or focused on its own: one control.
  expect(
    await row.evaluate(
      (el) =>
        el.querySelectorAll('a, button, input, select, textarea, [tabindex]')
          .length,
    ),
  ).toBe(0)
  await expect(row.getByRole('button')).toHaveCount(0)
  await expect(row.getByRole('link')).toHaveCount(0)
  // React's, the same.
  const react = summary(page, 'react-disclosure-own')
  await expect(react).toHaveText(/Offer\s*since 9 December\s*Change phase/)
  await expect(
    react.getByRole('heading', { level: 3, name: 'Offer' }),
  ).toBeVisible()
})

test('R-169: Enter and Space open and close your own summary; Tab leaves it', async ({
  page,
}) => {
  await load(page)
  for (const id of ['d-own', 'react-disclosure-own']) {
    const row = summary(page, id)
    await row.focus()
    await page.keyboard.press('Enter')
    await isOpen(page, id, true)
    await page.keyboard.press('Space')
    await isOpen(page, id, false)
    await row.focus()
    await page.keyboard.press('Tab')
    // Focus moves on, never to something inside the summary.
    expect(
      await row.evaluate(
        (el) =>
          el.contains(document.activeElement) && el !== document.activeElement,
      ),
      id,
    ).toBe(false)
  }
})

test('R-169: your own summary keeps the touch target, the marker and the title look; its words are plain', async ({
  page,
}) => {
  await load(page)
  const row = summary(page, 'd-own')
  expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  expect(await pointing(row)).toBe('down')
  const weight = (selector: string) =>
    page.locator(selector).evaluate((el) => getComputedStyle(el).fontWeight)
  expect(await weight('#d-own .sf-disclosure__title')).toBe(
    await weight('#d-basic .sf-disclosure__title'),
  )
  expect(await weight('#d-own .muted')).toBe('400')
  // The marker stays at the row's end, after the contents and the button's look.
  const fromEnd = await row.evaluate((el) => {
    const style = getComputedStyle(el)
    const marker = getComputedStyle(el, '::before')
    const content = el
      .querySelector('.sf-disclosure__content')!
      .getBoundingClientRect()
    const width =
      parseFloat(marker.marginLeft) +
      parseFloat(marker.borderLeftWidth) +
      parseFloat(marker.borderRightWidth)
    return (
      el.getBoundingClientRect().right -
      parseFloat(style.paddingRight) -
      (content.right + parseFloat(style.columnGap) + width)
    )
  })
  expect(Math.abs(fromEnd)).toBeLessThan(1)
  const look = (await page.locator('#d-own-look').boundingBox())!
  const box = (await row.boundingBox())!
  expect(look.x + look.width).toBeLessThan(box.x + box.width)
})

test('R-169: your own summary wraps on a narrow screen, inside its row', async ({
  page,
}) => {
  await load(page)
  await page
    .locator('.own-summary')
    .evaluate((el) => ((el as HTMLElement).style.width = '14rem'))
  const row = (await summary(page, 'd-own').boundingBox())!
  const heading = (await page
    .locator('#d-own .sf-disclosure__title')
    .boundingBox())!
  const look = (await page.locator('#d-own-look').boundingBox())!
  // The look moved to a line below the heading, and nothing sticks out.
  expect(look.y).toBeGreaterThan(heading.y + heading.height - 1)
  for (const part of [heading, look]) {
    expect(part.x + part.width).toBeLessThanOrEqual(row.x + row.width + 0.5)
  }
})

test("R-169: a ButtonLook in a summary takes the summary's hover", async ({
  page,
}, info) => {
  test.skip(info.project.name.startsWith('mobile-'), 'needs a mouse')
  await load(page)
  const look = page.locator('#d-own-look')
  const ground = () =>
    look.evaluate((el) => getComputedStyle(el).backgroundColor)
  await page.mouse.move(0, 0)
  const resting = await ground()
  // On the heading, away from the look.
  await page.locator('#d-own .sf-disclosure__title').hover()
  await expect.poll(ground).not.toBe(resting)
})

test('R-147: the title stays put when it opens', async ({ page }) => {
  await load(page)
  const title = page.locator('#d-basic .sf-disclosure__title')
  const before = (await title.boundingBox())!.x
  await summary(page, 'd-basic').click()
  await isOpen(page, 'd-basic', true)
  expect(Math.abs((await title.boundingBox())!.x - before)).toBeLessThan(0.5)
})

test('R-147: hover tints the summary', async ({ page }, info) => {
  test.skip(info.project.name.startsWith('mobile-'), 'needs a mouse')
  await load(page)
  const tint = () =>
    summary(page, 'd-basic').evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    )
  const before = await tint()
  await summary(page, 'd-basic').hover()
  expect(await tint()).not.toBe(before)
})

test('R-147: the focus ring shows after keys only', async ({ page }) => {
  await load(page)
  const ring = (id: string) =>
    summary(page, id).evaluate((el) => getComputedStyle(el).outlineStyle)
  await summary(page, 'd-basic').click()
  await summary(page, 'd-basic').focus()
  expect(await ring('d-basic')).toBe('none')
  // A key: the ring shows. Chromium and Firefox move on to the next summary; WebKit leaves a
  // summary out of the Tab order (also with Option), so the key marks the one it is on.
  await page.keyboard.press('Tab')
  const focused = page.locator('summary:focus')
  await expect(focused).toHaveCount(1)
  expect(
    await focused.evaluate((el) => getComputedStyle(el).outlineStyle),
  ).toBe('solid')
})

test('R-147: the marker shows in forced colours', async ({ page }, info) => {
  test.skip(
    info.project.name.includes('webkit'),
    "Playwright's WebKit does not apply forced colours",
  )
  await page.emulateMedia({ forcedColors: 'active' })
  await load(page)
  expect(await marker(summary(page, 'd-basic'))).toEqual({
    left: true,
    right: false,
    top: false,
  })
})

test('R-147: a long title wraps inside its column', async ({ page }) => {
  await load(page)
  const column = (await page.locator('#d-long').boundingBox())!
  const title = (await page
    .locator('#d-long .sf-disclosure__title')
    .boundingBox())!
  expect(title.x + title.width).toBeLessThanOrEqual(
    column.x + column.width + 0.5,
  )
})

test('R-148: a heading from titleAs is inside the summary and keeps its look', async ({
  page,
}) => {
  await load(page)
  const heading = summary(page, 'd-heading').getByRole('heading', {
    level: 4,
    name: 'How these numbers are worked out',
  })
  await expect(heading).toBeVisible()
  const [own, around] = await Promise.all(
    [heading, summary(page, 'd-heading')].map((locator) =>
      locator.evaluate((el) => {
        const style = getComputedStyle(el)
        return `${style.fontSize} ${style.fontWeight}`
      }),
    ),
  )
  expect(own).toBe(around)
  // Pressing the heading opens and closes it like the rest of the summary.
  await heading.click()
  await isOpen(page, 'd-heading', false)
  // Without titleAs, the title is no heading.
  await expect(summary(page, 'd-basic').getByRole('heading')).toHaveCount(0)
})

test('R-149: React: an uncontrolled one reports each change once', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  await summary(page, 'react-disclosure').click()
  await isOpen(page, 'react-disclosure', true)
  await summary(page, 'react-disclosure').click()
  await isOpen(page, 'react-disclosure', false)
  await expect(page.locator('#react-disclosure-log')).toHaveText(
    'uncontrolled: true\nuncontrolled: false',
  )
})

test('R-149: React: a controlled one is held open while a search finds something in it', async ({
  page,
}) => {
  await load(page)
  await expect(page.locator('section[data-hydrated]')).toHaveCount(1)
  await isOpen(page, 'react-disclosure-held', false)
  await expect(
    summary(page, 'react-disclosure-held').getByRole('heading', { level: 3 }),
  ).toHaveText('Hidden from the catalogue 3')
  await page.locator('#react-disclosure-search').fill('rye')
  await isOpen(page, 'react-disclosure-held', true)
  // A press is reported, but the parent keeps it open.
  await summary(page, 'react-disclosure-held').click()
  await expect(page.locator('#react-disclosure-log')).toHaveText(
    'controlled: false',
  )
  await isOpen(page, 'react-disclosure-held', true)
  await page.locator('#react-disclosure-search').fill('')
  await isOpen(page, 'react-disclosure-held', false)
  await summary(page, 'react-disclosure-held').click()
  await isOpen(page, 'react-disclosure-held', true)
  await expect(page.locator('#react-disclosure-log')).toHaveText(
    'controlled: false\ncontrolled: true',
  )
})

test('gallery: the Disclosure card has a live one', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('#gallery-disclosure')
  await card.locator('summary').click()
  await expect(card).toHaveJSProperty('open', true)
})
