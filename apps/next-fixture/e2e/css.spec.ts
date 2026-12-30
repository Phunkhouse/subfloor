import { expect, test, type Page } from '@playwright/test'

// Decision 0006: in the Next.js App Router, a page imports only base.css and each @subfloor/react
// component brings its own styles; a page without components carries none of them.

/** Every CSS rule the page has loaded, as text. */
const loadedCss = (page: Page) =>
  page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => {
        try {
          return [...sheet.cssRules].map((rule) => rule.cssText)
        } catch {
          return []
        }
      })
      .join('\n'),
  )

test('the components are styled by their own CSS, with only base.css imported', async ({
  page,
}) => {
  await page.goto('/')
  // Tokens from base.css.
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--sf-color-surface')
        .trim(),
    ),
  ).not.toBe('')

  await page.locator('#open-modal').click()
  const modal = page.locator('#modal')
  await expect(modal).toHaveAttribute('data-state', 'open')
  expect(
    await modal.evaluate((el) => getComputedStyle(el).borderTopLeftRadius),
  ).toBe('12px')
  await page.keyboard.press('Escape')
  await expect(modal).toHaveAttribute('data-state', 'closed')

  await page.locator('#menu-trigger').click()
  const menu = page.locator('#menu')
  await expect(menu).toHaveAttribute('data-state', 'open')
  expect(await menu.evaluate((el) => getComputedStyle(el).display)).toBe('flex')
  await page.keyboard.press('Escape')

  await page.locator('#show-snackbar').click()
  const snackbar = page.locator('.sf-snackbar[data-state="open"]')
  await expect(snackbar).toBeVisible()
  expect(await snackbar.evaluate((el) => getComputedStyle(el).position)).toBe(
    'fixed',
  )
})

// Which components' styles each page may load: exactly those of what it renders.
const all = [
  'sf-dialog',
  'sf-mobile-nav',
  'sf-popover',
  'sf-menu',
  'sf-snackbar',
  'sf-caret',
  'sf-field',
  'sf-file',
  'sf-select',
  'sf-segmented',
  'sf-scroll-row',
  'sf-skeleton',
  'sf-banner',
  'sf-note',
  'sf-tag',
  'sf-count',
  'sf-empty-state',
  'sf-disclosure',
  'sf-button',
  'sf-choice',
  'sf-calendar',
  'sf-date',
  'sf-time',
]
const pages = [
  { path: '/plain', what: 'no component', styles: [] },
  { path: '/snackbar-only', what: 'a client page', styles: ['sf-snackbar'] },
  {
    path: '/menu-only',
    what: 'a server component, with a trigger drawn as a Button',
    styles: ['sf-popover', 'sf-menu', 'sf-caret', 'sf-button'],
  },
  {
    path: '/select-only',
    what: 'a server component',
    styles: ['sf-caret', 'sf-field', 'sf-select'],
  },
  {
    path: '/segmented',
    what: 'a server component and a client one, with counts',
    styles: ['sf-segmented', 'sf-count'],
  },
  {
    path: '/scroll-row',
    what: 'a server component',
    styles: ['sf-scroll-row'],
  },
  {
    path: '/skeleton',
    what: 'a server component',
    styles: ['sf-skeleton'],
  },
  {
    path: '/banner',
    what: 'a server component',
    styles: ['sf-banner', 'sf-note'],
  },
  {
    path: '/tag',
    what: 'a server component',
    styles: ['sf-tag', 'sf-count'],
  },
  {
    path: '/empty-state',
    what: 'a server component',
    styles: ['sf-empty-state'],
  },
  {
    path: '/disclosure',
    what: "a server component, with a count and a summary's ButtonLook",
    styles: ['sf-count', 'sf-disclosure', 'sf-button'],
  },
  {
    path: '/button',
    what: 'a server component and client ones, one with a count on its corner',
    styles: ['sf-count', 'sf-button'],
  },
  {
    path: '/choices',
    what: 'a server component, with chips that count and scroll',
    styles: ['sf-field', 'sf-scroll-row', 'sf-count', 'sf-choice'],
  },
  {
    path: '/date',
    what: 'a server component',
    styles: ['sf-dialog', 'sf-popover', 'sf-field', 'sf-calendar', 'sf-date'],
  },
  {
    path: '/calendar',
    what: 'a server component',
    styles: ['sf-field', 'sf-calendar'],
  },
  {
    path: '/time',
    what: 'a server component',
    styles: ['sf-dialog', 'sf-popover', 'sf-field', 'sf-time'],
  },
  {
    path: '/fields',
    what: 'a server component',
    styles: ['sf-field'],
  },
  {
    path: '/file',
    what: 'a server component, with a button drawn as a Button',
    styles: ['sf-field', 'sf-file', 'sf-button'],
  },
]
for (const { path, what, styles } of pages) {
  test(`${path} (${what}) loads only the styles it uses`, async ({ page }) => {
    await page.goto(path)
    const css = await loadedCss(page)
    expect(css).toContain('--sf-color-surface')
    expect(all.filter((name) => css.includes(`.${name}`))).toEqual(styles)
  })
}

// Next.js's CSS build replaces `:dir()` with a list of languages, so a popover must not need it.
for (const part of ['ltr', 'rtl'] as const)
  test(`R-17: a menu lines up by the direction of its part after the CSS build (${part})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1000, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/menu-only')
    const menu = page.getByRole('menu', {
      name: 'Actions',
      includeHidden: true,
    })
    const gap = await menu.evaluate((el, part) => {
      const trigger = document.querySelector<HTMLElement>(
        `[popovertarget="${el.id}"]`,
      )!
      trigger.parentElement!.dir = part
      trigger.style.cssText +=
        '; position: fixed; left: 450px; top: 300px; width: 100px'
      ;(el as HTMLElement).showPopover()
      const t = trigger.getBoundingClientRect()
      const m = el.getBoundingClientRect()
      return {
        start: part === 'ltr' ? m.left - t.left : m.right - t.right,
        below: m.top - t.bottom,
      }
    }, part)
    expect(gap.start).toBeCloseTo(0, 0)
    expect(gap.below).toBeCloseTo(4, 0)
  })

test("R-163: a menu's button drawn as a Button keeps the Button's look and its caret turns after the CSS build", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/menu-only')
  const look = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const s = getComputedStyle(el)
      return [
        s.backgroundColor,
        s.color,
        s.borderTopColor,
        s.borderTopLeftRadius,
        s.minHeight,
        s.fontWeight,
      ]
    })
  const trigger = page.locator('#variant-menu-trigger')
  await expect(trigger).toHaveAttribute('data-variant', 'primary')
  expect(await look('#variant-menu-trigger')).toEqual(
    await look('#variant-reference'),
  )
  const caret = trigger.locator('.sf-button__label > .sf-caret')
  const turn = () => caret.evaluate((el) => getComputedStyle(el).rotate)
  expect(await turn()).toBe('none')
  await expect(page.locator('#variant-menu')).toHaveAttribute(
    'data-state',
    'closed',
  )
  await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  expect(await turn()).toBe('180deg')
})

test("R-172: a text button's own underline tokens survive the CSS build, and unset it keeps the words' colour", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/button')
  const underline = (selector: string) =>
    page.locator(`${selector} > .sf-button__label`).evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.textDecorationColor, s.textDecorationThickness, s.color]
    })
  const [color, thickness, words] = await underline('#text-plain')
  expect([color, thickness]).toEqual([words, 'from-font'])
  expect((await underline('#text-hover-only'))[0]).toBe('rgba(0, 0, 0, 0)')
  await page.locator('#text-hover-only').hover()
  const hovered = await underline('#text-hover-only')
  expect([hovered[0], hovered[1]]).toEqual([hovered[2], '1px'])
})

test("R-187: a button's own words on hover and while pressed survive the CSS build", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/button')
  const button = page.locator('#own-words')
  const look = () =>
    button.evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.backgroundColor, s.color]
    })
  expect(await look()).toEqual(['rgb(28, 25, 23)', 'rgb(250, 247, 242)'])
  await button.hover()
  expect(await look()).toEqual(['rgb(185, 28, 28)', 'rgb(255, 255, 255)'])
  // Pressed: its own ground, and the hovered words, as none of its own are set.
  await page.mouse.down()
  expect(await look()).toEqual(['rgb(127, 29, 29)', 'rgb(255, 255, 255)'])
  await page.mouse.up()
})

test("R-175: a calendar's range, its ends and the days between survive the CSS build", async ({
  page,
}) => {
  await page.goto('/calendar')
  const root = page.locator('#stay')
  await expect(root).toHaveAttribute('data-enhanced', '')
  await expect(root.locator('input').first()).toBeHidden()
  const look = (date: string) =>
    root.locator(`[data-day="${date}"]`).evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.backgroundColor, s.borderTopLeftRadius]
    })
  const [fill, round] = await look('2026-12-12')
  const [tint, square] = await look('2026-12-15')
  const [none] = await look('2026-12-22')
  expect(none).toBe('rgba(0, 0, 0, 0)')
  expect(tint).not.toBe(none)
  expect(tint).not.toBe(fill)
  expect(round).not.toBe('0px')
  expect(square).toBe('0px')
  // The first day is square where the range goes on.
  expect(
    await root
      .locator('[data-day="2026-12-12"]')
      .evaluate((el) => getComputedStyle(el).borderTopRightRadius),
  ).toBe('0px')
  await expect(root.locator('.sf-calendar-field__status')).not.toBeEmpty()
})

test("R-179, R-180, R-186: a calendar's closed days, words on a day and a gone day survive the CSS build", async ({
  page,
}) => {
  await page.goto('/calendar')
  const root = page.locator('#delivery')
  await expect(root).toHaveAttribute('data-enhanced', '')
  const day = (date: string) => root.locator(`[data-day="${date}"]`)
  const first = day('2026-12-14')
  await expect(first).toHaveAccessibleName(
    /^14, first, by 14:00, \w+, December 14, 2026$/,
  )
  await expect(first.locator('.sf-calendar__note')).toHaveText('by 14:00')
  expect(
    await first.evaluate((el) => {
      const number = el.querySelector('.sf-calendar__number')!
      const note = el.querySelector('.sf-calendar__note')!
      // One shape for every day once any has words (R-186): a row that wraps, the number first.
      return [
        getComputedStyle(el).display,
        el.closest('.sf-calendar')!.hasAttribute('data-words'),
        parseFloat(getComputedStyle(note).fontSize) <
          parseFloat(getComputedStyle(number).fontSize),
        note.getBoundingClientRect().top >=
          number.getBoundingClientRect().bottom - 1,
      ]
    }),
  ).toEqual(['flex', true, true, true])
  // Every number in a week on one line, every week one height.
  const rows = await root
    .locator('.sf-calendar__row:has([data-day])')
    .evaluateAll((all) =>
      all.map((row) => ({
        height: Math.round(row.getBoundingClientRect().height),
        tops: new Set(
          [...row.querySelectorAll('.sf-calendar__number')].map((n) =>
            Math.round(n.getBoundingClientRect().top),
          ),
        ).size,
      })),
    )
  expect(rows.every((row) => row.tops === 1)).toBe(true)
  expect(new Set(rows.map((row) => row.height)).size).toBe(1)
  const open = await day('2026-12-17').evaluate(
    (el) => getComputedStyle(el).color,
  )
  // The chosen day is closed: gone, dashed, not sent.
  const gone = day('2026-12-19')
  await expect(gone).toHaveAttribute('aria-disabled', 'true')
  await expect(gone).toHaveAccessibleName(
    /^19, no delivery, \w+, December 19, 2026, No longer available$/,
  )
  expect(
    await gone.evaluate((el) => {
      const s = getComputedStyle(el)
      return [s.borderTopStyle, s.color !== '', s.backgroundColor]
    }),
  ).toEqual(['dashed', true, 'rgba(0, 0, 0, 0)'])
  expect(await gone.evaluate((el) => getComputedStyle(el).color)).not.toBe(open)
  expect(
    await root
      .locator('input')
      .evaluate((el) => (el as HTMLInputElement).validationMessage),
  ).toBe('No longer available')
})

test("R-182, R-183: a calendar's weeks and fewer columns survive the CSS build", async ({
  page,
}) => {
  await page.goto('/calendar')
  const root = page.locator('#weeks')
  await expect(root).toHaveAttribute('data-enhanced', '')
  await expect(root.getByRole('columnheader')).toHaveCount(5)
  // Two rows of days, five columns wide, and the calendar as narrow as its columns.
  await expect(root.locator('[role="row"]')).toHaveCount(3)
  const columns = await root
    .locator('.sf-calendar__row')
    .first()
    .evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length,
    )
  expect(columns).toBe(5)
  const [narrow, wide] = await Promise.all(
    ['#weeks', '#stay'].map((id) =>
      page
        .locator(`${id} .sf-calendar`)
        .evaluate((el) => el.getBoundingClientRect().width),
    ),
  )
  expect(narrow! / wide!).toBeCloseTo(5 / 7, 1)
})

test("R-184: a calendar's line and Clear can be left out from React", async ({
  page,
}) => {
  await page.goto('/calendar')
  const own = page.locator('#own')
  await expect(own).toHaveAttribute('data-enhanced', '')
  await expect(own).toHaveAttribute('data-status', 'off')
  await expect(own).toHaveAttribute('data-clear', 'off')
  await expect(own.locator('.sf-calendar-field__status')).toBeHidden()
  await expect(own.locator('.sf-calendar-field__status')).toBeEmpty()
  await expect(own.getByRole('button', { name: 'Clear' })).toHaveCount(0)
  await expect(own.locator('[aria-selected="true"]')).toHaveCount(4)
  // A Calendar as it comes still says its days.
  await expect(page.locator('#stay .sf-calendar-field__status')).not.toBeEmpty()
})

test("R-185: a calendar's two months side by side survive the CSS build", async ({
  page,
}) => {
  await page.goto('/calendar')
  const two = page.locator('#two')
  await expect(two).toHaveAttribute('data-enhanced', '')
  await expect(two.locator('.sf-calendar__title')).toHaveText([
    'December 2026',
    'January 2027',
  ])
  await expect(two.locator('[aria-selected="true"]')).toHaveCount(7)
  const boxes = await two.locator('.sf-calendar__month').evaluateAll((all) =>
    all.map((el) => {
      const box = el.getBoundingClientRect()
      return { x: box.x, y: box.y, width: box.width }
    }),
  )
  // Side by side on this wide page, each as wide as its seven columns.
  expect(boxes[1]!.y).toBeCloseTo(boxes[0]!.y, 0)
  expect(boxes[1]!.x).toBeGreaterThan(boxes[0]!.x + boxes[0]!.width)
  const one = await page
    .locator('#stay .sf-calendar')
    .evaluate((el) => el.getBoundingClientRect().width)
  expect(boxes[0]!.width).toBeCloseTo(one, 0)
})

test("R-188: a delivery-day picker's day tokens, tags above and title survive the CSS build", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 })
  await page.goto('/calendar')
  const czech = page.locator('#delivery-cs')
  await expect(czech).toHaveAttribute('data-enhanced', '')
  const calendar = czech.locator('.sf-calendar')
  // A day that can be chosen takes the page's edge and fill; a closed one does not.
  const usable = czech.locator('[data-day="2027-03-16"]')
  const look = (cell: typeof usable) =>
    cell.evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.borderTopColor, style.backgroundColor]
    })
  expect(await look(usable)).toEqual(['rgb(1, 2, 3)', 'rgb(4, 5, 6)'])
  expect(await look(czech.locator('[data-day="2027-03-17"]'))).toEqual([
    'rgba(0, 0, 0, 0)',
    'rgba(0, 0, 0, 0)',
  ])
  // A tag too long beside its number goes above it, on a line of its own.
  await expect(calendar).toHaveAttribute('data-tags', 'above')
  const first = czech.locator('[data-day="2027-03-15"]')
  expect(
    await first.evaluate((el) => [
      getComputedStyle(el).display,
      getComputedStyle(el.querySelector('.sf-calendar__over')!).gridRowStart,
    ]),
  ).toEqual(['grid', '1'])
  // Words wrap between words only.
  expect(
    await czech
      .locator('[data-day="2027-03-17"] .sf-calendar__note')
      .evaluate((el) => getComputedStyle(el).overflowWrap),
  ).toBe('normal')
  // No Today button, and the month by name.
  await expect(czech.locator('.sf-calendar__action').first()).toBeHidden()
  await expect(czech.locator('.sf-calendar__title')).toHaveText('březen 2027')
})

test('R-201: the smaller letters of fields and selects survive the CSS build', async ({
  page,
}) => {
  for (const path of ['/fields/', '/select-only/']) {
    await page.goto(path)
    const control = page.locator('.sf-field__control').first()
    const adjust = () =>
      control.evaluate((el) =>
        getComputedStyle(el).getPropertyValue('font-size-adjust'),
      )
    expect(await adjust(), path).toBe('none')
    await page.evaluate(() => {
      const root = document.documentElement.style
      root.setProperty('--sf-field-font-size', '14px')
      root.setProperty('--sf-field-font-aspect', '0.5')
    })
    // 14/16 of the font's x-height, and a font size that iOS does not zoom in on.
    expect(parseFloat(await adjust()), path).toBeCloseTo(0.4375, 3)
    await expect(control).toHaveCSS('font-size', '16px')
  }
})
