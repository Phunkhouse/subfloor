import { expect, test, type Page } from '@playwright/test'

// R-10: with JavaScript off, the same markup works as far as the platform allows. Opening needs
// Invoker Commands; the backdrop needs `closedby`. Each is checked in the browser under test and
// the test is skipped, with the reason, where the platform has no support.

test.use({ javaScriptEnabled: false })

const support = (page: Page) =>
  page.evaluate(() => ({
    invokers: 'command' in HTMLButtonElement.prototype,
    closedby: 'closedBy' in HTMLDialogElement.prototype,
  }))

const placements = [
  {
    name: 'modal',
    path: '/modal/',
    trigger: '#open-modal',
    dialog: '#demo-modal',
  },
  {
    name: 'sidepanel',
    path: '/sidepanel/',
    trigger: '#open-sidepanel-end',
    dialog: '#sidepanel-end',
  },
  {
    name: 'sheet',
    path: '/sidepanel/',
    trigger: '#open-sheet',
    dialog: '#sheet',
  },
  {
    name: 'mobile nav',
    path: '/mobile-nav/',
    trigger: '#open-nav',
    dialog: '#site-nav',
  },
]

for (const c of placements) {
  test(`${c.name}: hidden until opened, then placed and styled like with the script`, async ({
    page,
  }) => {
    await page.goto(c.path)
    const dialog = page.locator(c.dialog)
    await expect(dialog).toBeHidden()
    test.skip(
      !(await support(page)).invokers,
      'no Invoker Commands in this browser',
    )

    await page.locator(c.trigger).click()
    await expect(dialog).toBeVisible()
    expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(true)
    // Measure where it ends up, after the opening transition. Polled: with JavaScript off,
    // Firefox never settles a promise returned to the test.
    await expect
      .poll(() =>
        dialog.evaluate((el) =>
          el.getAnimations().every((a) => a.playState === 'finished'),
        ),
      )
      .toBe(true)

    const box = (await dialog.boundingBox())!
    const viewport = page.viewportSize()!
    if (c.name === 'modal') {
      expect(Math.abs(box.x + box.width / 2 - viewport.width / 2)).toBeLessThan(
        10,
      )
    } else if (c.name === 'sidepanel' || c.name === 'mobile nav') {
      expect(Math.round(box.x + box.width)).toBeGreaterThanOrEqual(
        viewport.width - 20,
      )
      expect(Math.round(box.height)).toBe(viewport.height)
    } else {
      expect(Math.round(box.y + box.height)).toBe(viewport.height)
    }
    const backdrop = await dialog.evaluate(
      (el) => getComputedStyle(el, '::backdrop').backgroundColor,
    )
    expect(backdrop).not.toBe('rgba(0, 0, 0, 0)')
    // CSS alone stops the page scrolling (iOS touch scrolling aside, see docs/SPEC.md R-10).
    expect(
      await page.evaluate(
        () => getComputedStyle(document.documentElement).overflowY,
      ),
    ).toBe('hidden')
  })
}

test('modal: Escape and the close button close it', async ({ page }, info) => {
  await page.goto('/modal/')
  test.skip(
    !(await support(page)).invokers,
    'no Invoker Commands in this browser',
  )
  const dialog = page.locator('#demo-modal')
  await page.locator('#open-modal').click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  await page.locator('#open-modal').click()
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toBeHidden()
  // WebKit does not focus a clicked button, so without the script it has nothing to return to
  // (docs/SPEC.md R-10). With the script it does (R-07).
  if (!info.project.name.includes('webkit'))
    await expect(page.locator('#open-modal')).toBeFocused()
})

test('modal: the backdrop closes it where closedby is supported', async ({
  page,
}) => {
  await page.goto('/modal/')
  const { invokers, closedby } = await support(page)
  test.skip(
    !invokers || !closedby,
    'no Invoker Commands or closedby in this browser',
  )
  const dialog = page.locator('#demo-modal')
  await page.locator('#open-modal').click()
  await expect(dialog).toBeVisible()
  await page.mouse.click(10, 10)
  await expect(dialog).toBeHidden()
})

test('popover: the button opens it below itself, Escape and an outside press close it', async ({
  page,
}) => {
  // Without JavaScript a phone's header lists every page: make the screen tall enough for the
  // panel to fit below its button. Without room it opens above, as it should (R-17).
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 900 })
  await page.goto('/popover/')
  const panel = page.locator('#filter-popover')
  const trigger = page.locator('#filter-popover-trigger')
  await expect(panel).toBeHidden()
  await trigger.click()
  await expect(panel).toBeVisible()
  const t = (await trigger.boundingBox())!
  const p = (await panel.boundingBox())!
  expect(p.y).toBeGreaterThanOrEqual(t.y + t.height - 1)
  expect(Math.abs(p.x - t.x)).toBeLessThan(2)
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await trigger.click()
  await expect(panel).toBeVisible()
  await page.mouse.click(5, 5)
  await expect(panel).toBeHidden()
})

test('theme menu: the button opens the three choices; the page follows the device (R-80)', async ({
  page,
}) => {
  await page.goto('/theme-menu/')
  const menu = page.locator('#theme')
  await expect(menu).toBeHidden()
  await page.locator('#theme-trigger').click()
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('menuitemradio')).toHaveCount(3)
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./)
  await expect(
    page.locator('#theme-trigger [data-choice="system"]'),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})

test('snackbar: a server-rendered snackbar shows at the bottom, without the close button', async ({
  page,
}) => {
  await page.goto('/snackbar/sent/')
  const t = page.locator('#sent-snackbar')
  await expect(t).toBeVisible()
  await expect(t).toHaveAttribute('role', 'status')
  await expect(t.locator('.sf-snackbar__close')).toBeHidden()
  const b = (await t.boundingBox())!
  expect(b.y + b.height).toBeGreaterThan(page.viewportSize()!.height / 2)
})

test('form fields: the form sends the values, and an error is tied to its field', async ({
  page,
}) => {
  await page.goto('/form-fields/')
  await expect(page.locator('#invalid-select')).toHaveAccessibleDescription(
    /Choose a price group\.$/,
  )
  await expect(page.locator('#group')).toHaveValue('restaurants')
  await page.locator('#name').fill('Jana')
  await page.locator('#group').selectOption('public')
  await page.locator('#submit').click()
  await expect(page).toHaveURL(
    /\?name=Jana&group=public&plan=free&message=Hello$/,
  )
})

test('segmented: choices, the form and links work; the row scrolls', async ({
  page,
}) => {
  await page.goto('/segmented/')
  await expect(page.getByRole('radio', { name: '30 days' })).toBeChecked()
  await page.locator('#period label', { hasText: '90 days' }).click()
  await page.locator('#submit').click()
  await expect(page).toHaveURL(/\?period=90$/)

  await page.locator('#views a', { hasText: 'By attention' }).click()
  await expect(page).toHaveURL(/\?sort=attention$/)

  // The last choice of a long row can still be reached.
  const last = page.locator('#first-day label', { hasText: 'Sun' })
  await last.click()
  await expect(last.locator('input')).toBeChecked()
  // Wrapped choices are a grid of columns, and the saved one is marked, without the script.
  await page.setViewportSize({ width: 320, height: 800 })
  const stages = page.locator('#stages .sf-segmented__row')
  expect(await stages.evaluate((el) => getComputedStyle(el).display)).toBe(
    'grid',
  )
  expect(
    await stages.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(0)
  await expect(page.locator('#stages label[data-current]')).toHaveText(
    /Interview/,
  )
})

test('button: buttons, links and forms work, and nothing looks busy', async ({
  page,
}) => {
  await page.goto('/button/')
  await expect(page.locator('#primary .sf-button__spinner')).toBeHidden()
  await page.locator('#send').click()
  await expect(page).toHaveURL(/\?note=Hello&act=send$/)
  await expect(page.locator('#send .sf-button__spinner')).toBeHidden()
  await page.locator('#link').click()
  await expect(page).toHaveURL(/\?linked$/)
})

test('choices: rows, links and the form work; partly ticked shows as not ticked', async ({
  page,
}) => {
  await page.goto('/choices/')
  const mark = (id: string) =>
    page
      .locator(`#${id}`)
      .evaluate((el) => getComputedStyle(el, '::before').visibility)
  expect(await mark('on')).toBe('visible')
  expect(await mark('mixed')).toBe('hidden')
  // The browser's own check: the terms must be ticked first.
  await page.locator('#submit').click()
  await expect(page).toHaveURL(/\/choices\/$/)
  await page.locator('label[for="terms"]').click()
  await page.locator('label[for="tue"]').click()
  await page.locator('label[for="plan-1"]').click()
  await page.locator('label[for="alerts"]').click()
  await page.locator('#submit').click()
  await expect(page).toHaveURL(/\?terms=on&days=mon&days=tue&plan=pro$/)
})

test('radio cards and tiles: a press chooses, and the chosen one is marked (R-141)', async ({
  page,
}) => {
  await page.goto('/choices/')
  const card = (id: string) => page.locator(`.sf-choice:has(> #${id})`)
  await card('theme-cards-1').click({ position: { x: 5, y: 5 } })
  await expect(page.locator('#theme-cards-1')).toBeChecked()
  expect(
    await card('theme-cards-1').evaluate(
      (el) => getComputedStyle(el).boxShadow,
    ),
  ).toContain('inset')
  await card('colour-tiles-2').click()
  await expect(page.locator('#colour-tiles-2')).toBeChecked()
  expect(
    await card('colour-tiles-2').evaluate(
      (el) => getComputedStyle(el).boxShadow,
    ),
  ).not.toBe('none')
})

test('chips: a press chooses or ticks, the chosen chip is filled, a long row scrolls (R-143 to R-145)', async ({
  page,
}) => {
  await page.goto('/choices/')
  const chip = (id: string) => page.locator(`.sf-choice:has(> #${id})`)
  await chip('category-chips-1').click()
  await expect(page.locator('#category-chips-1')).toBeChecked()
  await expect(page.locator('#category-chips-0')).not.toBeChecked()
  const fill = (id: string) =>
    chip(id).evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(await fill('category-chips-1')).not.toBe(
    await fill('category-chips-0'),
  )
  await chip('gluten-free').click()
  await expect(page.locator('#gluten-free')).toBeChecked()
  await expect(page.locator('#vegan')).toBeChecked()
  // One row that scrolls; it starts at the first chip, as the script is not there to move it.
  const row = page.locator('#day-chips .sf-choice-group__options')
  expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
  expect(await row.evaluate((el) => el.scrollLeft)).toBe(0)
})

test('disclosure: a press opens and closes it, the same name opens one at a time, React too (R-146, R-149)', async ({
  page,
}) => {
  await page.goto('/disclosure/')
  // Firefox evaluates nothing in a page without JavaScript: the attribute, not the property.
  const open = (id: string, value: boolean) =>
    value
      ? expect(page.locator(`#${id}`)).toHaveAttribute('open')
      : expect(page.locator(`#${id}`)).not.toHaveAttribute('open')
  await page.locator('#d-basic > summary').click()
  await open('d-basic', true)
  await expect(page.locator('#d-basic .sf-disclosure__body')).toBeVisible()
  await page.locator('#d-faq-1 > summary').click()
  await page.locator('#d-faq-2 > summary').click()
  await open('d-faq-1', false)
  await open('d-faq-2', true)
  // The marker at the end changes nothing for the press (R-168).
  await page.locator('#d-end > summary').click()
  await open('d-end', true)
  // So does your own summary (R-169).
  await page.locator('#d-own > summary').click()
  await open('d-own', true)
  // React's server-rendered one works as plain HTML.
  await page.locator('#react-disclosure > summary').click()
  await open('react-disclosure', true)
})

test('R-192: pictures in a select show in its closed box where the browser can draw them', async ({
  page,
}) => {
  await page.goto('/form-fields/')
  const select = page.locator('#picture-select')
  await expect(select).toHaveValue('systerna')
  const styled = await page.evaluate(() =>
    CSS.supports('appearance: base-select'),
  )
  const shown = select.locator('selectedcontent')
  if (styled) {
    // As it is seen: WebKit may keep a copy of every option there and show one.
    await expect(shown).toHaveText('Systerna', { useInnerText: true })
    await expect(
      shown.locator('.sf-select__dot').filter({ visible: true }),
    ).toHaveCount(1)
  }
  // React's select is words alone until React runs.
  await expect(page.locator('#react-picture')).toHaveValue('work')
  await expect(page.locator('#react-picture .sf-select__mark')).toHaveCount(0)
})

test('R-193, R-194: a filter has its label inside and its changed look', async ({
  page,
}) => {
  await page.goto('/form-fields/')
  const dot = (id: string) =>
    page
      .locator('.sf-select', { has: page.locator(`#${id}`) })
      .evaluate((el) => getComputedStyle(el, '::after').content !== 'none')
  for (const id of ['filter-project', 'react-filter']) {
    await expect(page.locator(`.sf-select > label[for="${id}"]`)).toBeVisible()
    expect(await dot(id)).toBe(false)
    await page.locator(`#${id}`).selectOption({ index: 1 })
    await expect.poll(() => dot(id)).toBe(true)
  }
})

test('text fields: no clear button that does nothing; search and a suffix are sent', async ({
  page,
}) => {
  await page.goto('/form-fields/')
  await expect(page.locator('#search-plain + .sf-field__clear')).toBeHidden()
  await page.locator('#search').fill('carrots')
  await expect(page.locator('#budget')).toHaveAccessibleDescription(/Kč/)
  await page.locator('#kinds-submit').click()
  await expect(page).toHaveURL(/\?q=carrots&budget=12O0$/)
})

test('date field: the browser’s own field is there, with its limits, and is sent', async ({
  page,
}) => {
  await page.goto('/date-field/')
  const start = page.locator('#start')
  await expect(start).toBeVisible()
  expect(await start.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  await expect(page.locator('.sf-date__text')).toHaveCount(0)
  await start.fill('2026-12-24')
  await page.locator('#submit').click()
  await expect(page).toHaveURL(/\?start=2026-12-24&until=2026-11-30$/)
})

test('R-176: a calendar is the browser’s own date fields, labelled and sent', async ({
  page,
}) => {
  await page.goto('/calendar/')
  await expect(page.locator('.sf-calendar')).toHaveCount(0)
  const from = page.getByLabel('First day').first()
  await expect(from).toBeVisible()
  await expect(from).toHaveAttribute('id', 'stay-0')
  await expect(page.locator('#stay-1')).toBeVisible()
  await from.fill('2026-12-20')
  await page.locator('#stay-1').fill('2026-12-24')
  await page.locator('#submit').click()
  await expect(page).toHaveURL(
    /\?from=2026-12-20&to=2026-12-24&day=2026-11-30$/,
  )
})

test('R-180: without the script a closed day is not refused, so the server checks it', async ({
  page,
}) => {
  await page.goto('/calendar/')
  await expect(page.locator('.sf-calendar')).toHaveCount(0)
  await expect(page.locator('#gone-0')).toHaveValue('2026-12-19')
  await page.locator('#gone-submit').click()
  await expect(page).toHaveURL(/\?gone=2026-12-19$/)
})

test('time field: the browser’s own field is there, with its limits, and is sent', async ({
  page,
}) => {
  await page.goto('/time-field/')
  const start = page.locator('#start')
  await expect(start).toBeVisible()
  expect(await start.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  await expect(page.locator('.sf-time__text')).toHaveCount(0)
  await start.fill('09:15')
  await page.locator('#submit').click()
  await expect(page).toHaveURL(/\?start=09%3A15&until=14%3A30$/)
})

test('R-61: date and time fields are as tall as others, with the text at the start, and grow', async ({
  page,
}) => {
  for (const [path, type] of [
    ['/date-field/', 'date'],
    ['/time-field/', 'time'],
  ] as const) {
    await page.goto(path)
    for (const id of ['until', 'narrow']) {
      const field = page.locator(`#${id}`)
      await expect(field).toHaveAttribute('type', type)
      expect((await field.boundingBox())!.height, id).toBe(44)
      // iOS needs these three to keep the field inside its place, with its text at the start.
      await expect(field).toHaveCSS('appearance', 'none')
      await expect(field).toHaveCSS('max-width', '100%')
      await expect(field).toHaveCSS('text-align', 'start')
    }
    expect((await page.locator('#narrow').boundingBox())!.width).toBe(160)
    // Not `addStyleTag`: without JavaScript, it never ends.
    await page
      .locator('html')
      .evaluate((el) => el.style.setProperty('--sf-field-font-size', '40px'))
    expect(
      (await page.locator('#until').boundingBox())!.height,
    ).toBeGreaterThan(50)
  }
})
