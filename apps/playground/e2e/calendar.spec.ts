import { createRequire } from 'node:module'
import { expect, test, type Locator, type Page } from '@playwright/test'

// Calendar: requirements R-173 to R-176, R-179 to R-183, R-186 and R-188 in docs/SPEC.md (no-JS in no-js.spec.ts; the month's
// keyboard and look, which it shares with the date field, in date-field.spec.ts).

const TODAY = '2026-11-16'

async function load(page: Page) {
  // A fixed day, so that "today" is known; the timers still run.
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00`))
  await page.goto('/calendar/')
  await expect(
    page.getByRole('region', { name: 'React demo' }),
  ).toHaveAttribute('data-hydrated', '')
  await expect(
    page.locator('.sf-calendar-field:not([data-enhanced])'),
  ).toHaveCount(0)
}

/** Wide enough that the days hold their words; under 4rem a day shows a dot instead (R-186). */
const roomy = (page: Page) => page.setViewportSize({ width: 1024, height: 900 })

const root = (page: Page, id: string) => page.locator(`#${id}`)
const day = (page: Page, id: string, date: string) =>
  root(page, id).locator(`[data-day="${date}"]`)
const values = (page: Page, id: string) =>
  root(page, id)
    .locator('input')
    .evaluateAll((all) => all.map((el) => (el as HTMLInputElement).value))
const selected = (page: Page, id: string) =>
  root(page, id)
    .locator('[data-day][aria-selected="true"]')
    .evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.day))
const title = (page: Page, id: string) =>
  root(page, id).locator('.sf-calendar__title')
const status = (page: Page, id: string) =>
  root(page, id).locator('.sf-calendar-field__status')
const move = (page: Page, id: string, which: 'previous' | 'next') =>
  root(page, id)
    .locator('.sf-calendar__move')
    .nth(which === 'previous' ? 0 : 1)

const style = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  )
/** A colour as the screen has it, `[r, g, b]`, whatever its notation (`color-mix` included). */
const painted = (locator: Locator, property: string) =>
  locator.evaluate((el, name) => {
    const context = document.createElement('canvas').getContext('2d')!
    context.fillStyle = getComputedStyle(el).getPropertyValue(name)
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }, property)

/** The WCAG contrast of two opaque colours. */
function contrast(a: number[], b: number[]): number {
  const luminance = (colour: number[]) => {
    const [r, g, bl] = colour.map((part) => {
      const c = part / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!
  }
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

test.describe('R-173: choosing', () => {
  test('a first press chooses one day, the next makes it the first or the last, and a press on a range starts again', async ({
    page,
  }) => {
    await load(page)
    // The native fields keep the values, out of sight.
    await expect(page.locator('#stay-0')).toBeHidden()
    await expect(title(page, 'stay')).toHaveText('December 2026')
    expect(await selected(page, 'stay')).toHaveLength(7)

    await day(page, 'stay', '2026-12-20').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-20', '2026-12-20'])
    expect(await selected(page, 'stay')).toEqual(['2026-12-20'])
    // Backwards: the pressed day becomes the first.
    await day(page, 'stay', '2026-12-15').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-15', '2026-12-20'])
    expect(await selected(page, 'stay')).toEqual([
      '2026-12-15',
      '2026-12-16',
      '2026-12-17',
      '2026-12-18',
      '2026-12-19',
      '2026-12-20',
    ])
    // A press on a complete range starts again.
    await day(page, 'stay', '2026-12-24').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-24', '2026-12-24'])
    await day(page, 'stay', '2026-12-26').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-24', '2026-12-26'])

    // A form sends them by their names.
    await page.locator('#submit').click()
    await expect(page).toHaveURL(
      /\?from=2026-12-24&to=2026-12-26&day=2026-11-30$/,
    )
  })

  test('a range runs across months: the first day stays chosen while the next month is shown', async ({
    page,
  }) => {
    await load(page)
    await day(page, 'stay', '2026-12-28').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-28', '2026-12-28'])
    await move(page, 'stay', 'next').click()
    await expect(title(page, 'stay')).toHaveText('January 2027')
    await day(page, 'stay', '2027-01-04').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-28', '2027-01-04'])
    expect(await selected(page, 'stay')).toEqual([
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
      '2027-01-04',
    ])
    await expect(day(page, 'stay', '2027-01-04')).toHaveAccessibleName(
      /Last day$/,
    )
    // Back in December, its part of the range is selected, from the first day on.
    await move(page, 'stay', 'previous').click()
    expect(await selected(page, 'stay')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
    ])
    await expect(day(page, 'stay', '2026-12-28')).toHaveAccessibleName(
      /First day$/,
    )
    // Backwards across months too: from 2 January, a day in December becomes the first
    // (within its 14 days, `maxSpan`).
    await move(page, 'stay', 'next').click()
    await day(page, 'stay', '2027-01-02').click()
    expect(await values(page, 'stay')).toEqual(['2027-01-02', '2027-01-02'])
    await move(page, 'stay', 'previous').click()
    await day(page, 'stay', '2026-12-26').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-26', '2027-01-02'])
    // The words under the days name both ends.
    const words = await page.evaluate(() =>
      new Intl.DateTimeFormat('en', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).formatRange(
        new Date('2026-12-26T00:00Z'),
        new Date('2027-01-02T00:00Z'),
      ),
    )
    await expect(status(page, 'stay')).toHaveText(words)
  })

  test('with maxSpan, one chosen day leaves only the days that keep the range that long', async ({
    page,
  }) => {
    await load(page)
    await day(page, 'stay', '2026-12-20').click()
    // 14 days, both ends counted: 7 December to 2 January.
    await expect(day(page, 'stay', '2026-12-07')).toBeEnabled()
    await expect(day(page, 'stay', '2026-12-06')).toBeDisabled()
    await move(page, 'stay', 'next').click()
    await expect(title(page, 'stay')).toHaveText('January 2027')
    await expect(day(page, 'stay', '2027-01-02')).toBeEnabled()
    await expect(day(page, 'stay', '2027-01-03')).toBeDisabled()
    await day(page, 'stay', '2027-01-02').click()
    expect(await values(page, 'stay')).toEqual(['2026-12-20', '2027-01-02'])
    // A complete range: only `min` and `max` limit the next press.
    await expect(day(page, 'stay', '2027-01-20')).toBeEnabled()
  })

  test('the keyboard moves through the days and Enter chooses, keeping the focus on the day', async ({
    page,
  }) => {
    await load(page)
    // Tab reaches the first day of the range.
    await day(page, 'stay', '2026-12-12').focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(day(page, 'stay', '2026-12-14')).toBeFocused()
    await page.keyboard.press('Enter')
    expect(await values(page, 'stay')).toEqual(['2026-12-14', '2026-12-14'])
    await expect(day(page, 'stay', '2026-12-14')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Space')
    expect(await values(page, 'stay')).toEqual(['2026-12-14', '2026-12-21'])
    await expect(day(page, 'stay', '2026-12-21')).toBeFocused()
    await expect(day(page, 'stay', '2026-12-21')).toHaveAttribute(
      'tabindex',
      '0',
    )

    // One day: Enter chooses it, and the next month is shown for it.
    await day(page, 'day', '2026-11-30').focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')
    expect(await values(page, 'day')).toEqual(['2026-12-01'])
    await expect(title(page, 'day')).toHaveText('December 2026')
    await expect(day(page, 'day', '2026-12-01')).toBeFocused()
  })

  test('Clear keeps the focus on a day, and Today shows its month', async ({
    page,
  }) => {
    await load(page)
    const clear = root(page, 'day').getByRole('button', { name: 'Clear' })
    await clear.focus()
    await page.keyboard.press('Enter')
    expect(await values(page, 'day')).toEqual([''])
    await expect(clear).toBeHidden()
    await expect(day(page, 'day', '2026-11-30')).toBeFocused()

    // Another month, then Today: today is chosen and shown.
    await move(page, 'day', 'next').click()
    await expect(title(page, 'day')).toHaveText('December 2026')
    await root(page, 'day').getByRole('button', { name: 'Today' }).click()
    expect(await values(page, 'day')).toEqual([TODAY])
    await expect(title(page, 'day')).toHaveText('November 2026')
    await expect(day(page, 'day', TODAY)).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  test('right to left, the arrows follow the reading and the month buttons point their way', async ({
    page,
  }) => {
    await load(page)
    const start = day(page, 'arabic', '2026-12-12')
    await start.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(day(page, 'arabic', '2026-12-13')).toBeFocused()
    expect(
      await move(page, 'arabic', 'previous')
        .locator('svg')
        .evaluate((el) => getComputedStyle(el).transform),
    ).toBe('matrix(-1, 0, 0, 1, 0, 0)')
  })
})

test.describe('R-174: names', () => {
  test('a range is selected as many days, its ends are named, and it is read out in words', async ({
    page,
  }) => {
    await load(page)
    await expect(root(page, 'stay').getByRole('grid')).toHaveAttribute(
      'aria-multiselectable',
      'true',
    )
    await expect(root(page, 'day').getByRole('grid')).not.toHaveAttribute(
      'aria-multiselectable',
    )
    await expect(day(page, 'stay', '2026-12-12')).toHaveAttribute(
      'aria-label',
      'Saturday, December 12, 2026, First day',
    )
    await expect(day(page, 'stay', '2026-12-15')).toHaveAttribute(
      'aria-label',
      'Tuesday, December 15, 2026',
    )
    await expect(day(page, 'stay', '2026-12-18')).toHaveAttribute(
      'aria-label',
      'Friday, December 18, 2026, Last day',
    )
    const said = status(page, 'stay')
    await expect(said).toHaveAttribute('aria-live', 'polite')
    // As the browser's own `Intl` writes them in that language.
    const words = (start: string, end: string, language = 'en') =>
      page.evaluate(
        ([a, b, lang]) =>
          new Intl.DateTimeFormat(lang, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
          }).formatRange(new Date(`${a}T00:00Z`), new Date(`${b}T00:00Z`)),
        [start, end, language],
      )
    await expect(said).toHaveText(await words('2026-12-12', '2026-12-18'))

    await day(page, 'stay', '2026-12-20').click()
    await expect(day(page, 'stay', '2026-12-20')).toHaveAttribute(
      'aria-label',
      'Sunday, December 20, 2026, First day, Last day',
    )
    await expect(said).toHaveText('December 20, 2026')
    await day(page, 'stay', '2026-12-22').click()
    await expect(said).toHaveText(await words('2026-12-20', '2026-12-22'))

    // In another language, with our words translated.
    await expect(day(page, 'czech', '2026-12-12')).toHaveAttribute(
      'aria-label',
      /, První den$/,
    )
    await expect(status(page, 'czech')).toHaveText(
      await words('2026-12-12', '2026-12-18', 'cs'),
    )
  })
})

test.describe('R-175: look', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`the ends are filled, the days between have a lighter fill, and both keep their text readable (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await load(page)
      const end = day(page, 'stay', '2026-12-12')
      const between = day(page, 'stay', '2026-12-15')
      const other = day(page, 'stay', '2026-12-22')
      const fill = await painted(end, 'background-color')
      const tint = await painted(between, 'background-color')
      expect(tint).not.toEqual(fill)
      expect(await style(other, 'background-color')).toBe('rgba(0, 0, 0, 0)')
      expect(await style(between, 'border-top-left-radius')).toBe('0px')
      expect(await style(end, 'border-top-left-radius')).not.toBe('0px')
      // The ends are square on the side where the range goes on, so they join the days between.
      const last = day(page, 'stay', '2026-12-18')
      expect(await style(end, 'border-top-right-radius')).toBe('0px')
      expect(await style(end, 'border-bottom-right-radius')).toBe('0px')
      expect(await style(last, 'border-top-left-radius')).toBe('0px')
      expect(await style(last, 'border-top-right-radius')).not.toBe('0px')
      expect(
        contrast(await painted(end, 'color'), fill),
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        contrast(await painted(between, 'color'), tint),
      ).toBeGreaterThanOrEqual(4.5)
    })
  }

  test('right to left, the ends are square on the other side; a range of one day stays round', async ({
    page,
  }) => {
    await load(page)
    const first = day(page, 'arabic', '2026-12-12')
    const last = day(page, 'arabic', '2026-12-18')
    expect(await style(first, 'border-top-left-radius')).toBe('0px')
    expect(await style(first, 'border-top-right-radius')).not.toBe('0px')
    expect(await style(last, 'border-top-right-radius')).toBe('0px')
    expect(await style(last, 'border-top-left-radius')).not.toBe('0px')

    await day(page, 'stay', '2026-12-20').click()
    const one = day(page, 'stay', '2026-12-20')
    await expect(one).toHaveAttribute('data-range', 'start end')
    for (const corner of [
      'top-left',
      'top-right',
      'bottom-left',
      'bottom-right',
    ])
      expect(await style(one, `border-${corner}-radius`)).not.toBe('0px')
  })

  test('in forced colours, the ends are filled and the days between boxed', async ({
    page,
  }, info) => {
    test.skip(
      info.project.name.includes('webkit'),
      "Playwright's WebKit does not apply forced colours",
    )
    await page.emulateMedia({ forcedColors: 'active' })
    await load(page)
    const system = (name: string) =>
      page.evaluate((color) => {
        const probe = document.body.appendChild(document.createElement('i'))
        probe.style.cssText = `forced-color-adjust: none; color: ${color}`
        const found = getComputedStyle(probe).color
        probe.remove()
        return found
      }, name)
    const end = day(page, 'stay', '2026-12-18')
    const between = day(page, 'stay', '2026-12-15')
    expect(await style(end, 'background-color')).toBe(await system('Highlight'))
    expect(await style(between, 'background-color')).toBe(
      await system('Canvas'),
    )
    expect(await style(between, 'border-top-color')).toBe(
      await system('Highlight'),
    )
  })
})

test.describe('R-176: forms and states', () => {
  test('a required range that is empty stops the form, says so under the days and focuses them', async ({
    page,
  }) => {
    await load(page)
    const error = root(page, 'required').locator('.sf-calendar-field__error')
    await expect(error).toBeHidden()
    await page.locator('#required-submit').click()
    await expect(error).toBeVisible()
    await expect(error).not.toBeEmpty()
    await expect(page).toHaveURL(/\/calendar\/$/)
    await expect(
      root(page, 'required').locator('[data-day]:focus'),
    ).toHaveCount(1)
    await day(page, 'required', TODAY).click()
    await expect(error).toBeHidden()
    await page.locator('#required-submit').click()
    await expect(page).toHaveURL(/\?first=2026-11-16&last=2026-11-16$/)
  })

  test('reset gives the first days back; a disabled one takes no focus', async ({
    page,
  }) => {
    await load(page)
    await day(page, 'stay', '2026-12-24').click()
    await page.locator('#reset').click()
    await expect
      .poll(() => values(page, 'stay'))
      .toEqual(['2026-12-12', '2026-12-18'])
    await expect(day(page, 'stay', '2026-12-15')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(day(page, 'stay', '2026-12-24')).toHaveAttribute(
      'aria-selected',
      'false',
    )

    const disabled = root(page, 'disabled')
    await expect(disabled).toHaveAttribute('data-disabled', '')
    expect(
      await disabled
        .locator('.sf-calendar-field__ui')
        .evaluate((el) => (el as HTMLElement).inert),
    ).toBe(true)
  })

  test('in plain HTML, sync() shows values a script set, and the behaviour can be removed and added again', async ({
    page,
  }) => {
    await load(page)
    await page.locator('#plain-set').click()
    await expect(status(page, 'plain-root')).toContainText('January')
    await page.locator('#plain-destroy').click()
    await expect(page.locator('#plain-from')).toBeVisible()
    await expect(root(page, 'plain-root').locator('.sf-calendar')).toHaveCount(
      0,
    )
    await page.locator('#plain-create').click()
    await expect(page.locator('#plain-from')).toBeHidden()
    await expect(root(page, 'plain-root').locator('.sf-calendar')).toHaveCount(
      1,
    )
  })

  test('in a sheet, Apply takes the chosen days', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page)
    await page.locator('#open-sheet').click()
    const sheet = page.locator('#dates-sheet')
    await expect(sheet).toHaveAttribute('data-state', 'open')
    await day(page, 'in-sheet', '2026-11-20').click()
    await day(page, 'in-sheet', '2026-11-24').click()
    await page.locator('#apply').click()
    await expect(sheet).toHaveAttribute('data-state', 'closed')
    await expect(page.locator('#sheet-result')).toHaveText(
      '2026-11-20 – 2026-11-24',
    )
  })
})

test.describe('R-176: React', () => {
  test('onValueChange reports each change once, as a day or a range; a parent that keeps its value gets it back', async ({
    page,
  }) => {
    await load(page)
    const log = page.locator('#react-log')
    await day(page, 'react-stay', '2026-12-20').click()
    await day(page, 'react-stay', '2026-12-22').click()
    await expect(log).toHaveText(
      'stay 2026-12-20/2026-12-20, stay 2026-12-20/2026-12-22',
    )
    expect(await values(page, 'react-stay')).toEqual([
      '2026-12-20',
      '2026-12-22',
    ])

    await day(page, 'react-day', '2026-11-25').click()
    await expect(log).toContainText(', day 2026-11-25')

    await day(page, 'react-held', '2026-11-25').click()
    await expect(log).toContainText(', held 2026-11-25/2026-11-25')
    await expect
      .poll(() => values(page, 'react-held'))
      .toEqual(['2026-11-20', '2026-11-22'])
    await expect(day(page, 'react-held', '2026-11-21')).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await page.locator('#react-set').click()
    await expect
      .poll(() => values(page, 'react-stay'))
      .toEqual(['2027-01-04', '2027-01-08'])
    await expect(status(page, 'react-stay')).toContainText('January')
  })
})

test.describe('R-179: closed days and words on a day', () => {
  test('a closed day stays in view and is reached by the arrows, read out with its words, but not chosen', async ({
    page,
  }) => {
    await load(page)
    const closed = day(page, 'delivery', '2026-12-19')
    await expect(closed).toBeVisible()
    await expect(closed).toHaveAttribute('aria-disabled', 'true')
    await expect(closed).toHaveAccessibleName(
      /^19, no delivery, \w+, December 19, 2026$/,
    )
    // A press does nothing.
    await closed.click({ force: true })
    expect(await values(page, 'delivery')).toEqual(['2026-12-16'])
    // The arrows reach it, and Enter does nothing either.
    await day(page, 'delivery', '2026-12-16').focus()
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
    await expect(closed).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    expect(await values(page, 'delivery')).toEqual(['2026-12-16'])
    // An open day still is chosen.
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('Enter')
    expect(await values(page, 'delivery')).toEqual(['2026-12-18'])
    // Days before min stay out of reach, as before.
    await expect(day(page, 'delivery', '2026-12-13')).toBeDisabled()
  })

  test('words above and under the number are shown and are part of the name', async ({
    page,
  }) => {
    await roomy(page)
    await load(page)
    const first = day(page, 'delivery', '2026-12-14')
    await expect(first.locator('.sf-calendar__over')).toHaveText('first')
    await expect(first.locator('.sf-calendar__number')).toHaveText('14')
    await expect(first.locator('.sf-calendar__note')).toHaveText('by 14:00')
    await expect(first).toHaveAccessibleName(
      /^14, first, by 14:00, \w+, December 14, 2026$/,
    )
    // The number, then the words under it (where the word above goes: R-186).
    const top = async (part: string) =>
      (await first.locator(part).boundingBox())!.y
    expect(await top('.sf-calendar__number')).toBeLessThan(
      await top('.sf-calendar__note'),
    )
    // The words stay inside the day.
    const box = (await first.boundingBox())!
    const note = (await first.locator('.sf-calendar__note').boundingBox())!
    expect(note.x).toBeGreaterThanOrEqual(box.x - 0.5)
    expect(note.x + note.width).toBeLessThanOrEqual(box.x + box.width + 0.5)
    expect(note.y + note.height).toBeLessThanOrEqual(box.y + box.height + 0.5)
  })

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`a closed day is muted and struck through, its words readable (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await load(page)
      const closed = day(page, 'delivery', '2026-12-19')
      const open = day(page, 'delivery', '2026-12-17')
      expect(await style(closed, 'color')).not.toBe(await style(open, 'color'))
      expect(await style(closed, 'opacity')).toBe('1')
      expect(await style(closed, 'background-color')).toBe('rgba(0, 0, 0, 0)')
      expect(
        await style(
          closed.locator('.sf-calendar__number'),
          'text-decoration-line',
        ),
      ).toContain('line-through')
      // The page's surface, as the screen has it (a token may be `light-dark()`).
      const surface = await page.locator('#delivery').evaluate((el) => {
        const probe = el.appendChild(document.createElement('i'))
        probe.style.background = 'var(--sf-color-surface)'
        const context = document.createElement('canvas').getContext('2d')!
        context.fillStyle = getComputedStyle(probe).backgroundColor
        probe.remove()
        context.fillRect(0, 0, 1, 1)
        return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
      })
      expect(
        contrast(await painted(closed, 'color'), surface),
      ).toBeGreaterThanOrEqual(4.5)
    })
  }

  test('in forced colours, a closed day is grey text and a gone one boxed', async ({
    page,
  }, info) => {
    test.skip(
      info.project.name.includes('webkit'),
      "Playwright's WebKit does not apply forced colours",
    )
    await page.emulateMedia({ forcedColors: 'active' })
    await load(page)
    const system = (name: string) =>
      page.evaluate((color) => {
        const probe = document.body.appendChild(document.createElement('i'))
        probe.style.cssText = `forced-color-adjust: none; color: ${color}`
        const found = getComputedStyle(probe).color
        probe.remove()
        return found
      }, name)
    expect(await style(day(page, 'delivery', '2026-12-19'), 'color')).toBe(
      await system('GrayText'),
    )
    const gone = day(page, 'gone', '2026-12-19')
    expect(await style(gone, 'border-top-style')).toBe('dashed')
    expect(await style(gone, 'border-top-color')).toBe(
      await system('CanvasText'),
    )
  })
})

test.describe('R-180: a chosen day that is closed now', () => {
  test('is marked gone and named so, and the form does not send it until another day is chosen', async ({
    page,
  }) => {
    await load(page)
    const gone = day(page, 'gone', '2026-12-19')
    await expect(gone).toHaveAttribute('data-gone', '')
    await expect(gone).toHaveAccessibleName(
      /^19, no delivery, \w+, December 19, 2026, No longer available$/,
    )
    expect(await style(gone, 'border-top-style')).toBe('dashed')
    expect(await style(gone, 'background-color')).toBe('rgba(0, 0, 0, 0)')
    // Its wider edge does not change its size: as tall as the same day not chosen.
    const height = async (locator: Locator) =>
      (await locator.boundingBox())!.height
    expect(await height(gone)).toBeCloseTo(
      await height(day(page, 'delivery', '2026-12-19')),
      0,
    )
    // A day that is open is not gone.
    await expect(day(page, 'delivery', '2026-12-16')).not.toHaveAttribute(
      'data-gone',
    )
    const error = root(page, 'gone').locator('.sf-calendar-field__error')
    await page.locator('#gone-submit').click()
    await expect(error).toHaveText('No longer available')
    await expect(page).toHaveURL(/\/calendar\/$/)
    await expect(root(page, 'gone').locator('[data-day]:focus')).toHaveCount(1)
    await day(page, 'gone', '2026-12-17').click()
    await expect(error).toBeHidden()
    await expect(gone).not.toHaveAttribute('data-gone')
    await page.locator('#gone-submit').click()
    await expect(page).toHaveURL(/\?gone=2026-12-17$/)
  })
})

test.describe('R-182: a few weeks instead of a month', () => {
  test('shows three weeks from the week of min, and the buttons move by three weeks while there are days', async ({
    page,
  }) => {
    await load(page)
    const shown = () =>
      root(page, 'weeks')
        .locator('[data-day]')
        .evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.day))
    let days = await shown()
    expect(days).toHaveLength(18)
    expect(days[0]).toBe('2026-11-16')
    expect(days.at(-1)).toBe('2026-12-05')
    // The title is the stretch, from the first day shown to the last, with short months so that
    // it keeps to one line (SUB-99).
    const stretch = await page.evaluate(() =>
      new Intl.DateTimeFormat('en', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).formatRange(
        new Date('2026-11-16T00:00Z'),
        new Date('2026-12-05T00:00Z'),
      ),
    )
    await expect(title(page, 'weeks')).toHaveText(stretch)
    await expect(move(page, 'weeks', 'previous')).toHaveAttribute(
      'aria-label',
      'Earlier weeks',
    )
    await expect(move(page, 'weeks', 'previous')).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await expect(move(page, 'weeks', 'next')).toHaveAccessibleName(
      'Later weeks',
    )
    await move(page, 'weeks', 'next').click()
    days = await shown()
    expect(days[0]).toBe('2026-12-07')
    expect(days.at(-1)).toBe('2026-12-26')
    await expect(move(page, 'weeks', 'previous')).not.toHaveAttribute(
      'aria-disabled',
    )
    // Three rows of days under the names of the days.
    await expect(root(page, 'weeks').locator('[role="row"]')).toHaveCount(4)
    // Page Down moves by three weeks too, keeping the weekday.
    await day(page, 'weeks', '2026-12-09').click()
    await page.keyboard.press('PageDown')
    await expect(day(page, 'weeks', '2026-12-30')).toBeFocused()
    // With Shift, one stretch all the same, not twelve.
    await page.keyboard.press('Shift+PageUp')
    await expect(day(page, 'weeks', '2026-12-09')).toBeFocused()
  })
})

test.describe('R-183: fewer weekdays', () => {
  test('only the given weekdays have a column, the others cannot be chosen, and the arrows skip them', async ({
    page,
  }) => {
    await load(page)
    const heads = root(page, 'weeks').getByRole('columnheader')
    await expect(heads).toHaveCount(6)
    await expect(heads.first()).toHaveAttribute('aria-label', 'Monday')
    await expect(heads.last()).toHaveAttribute('aria-label', 'Saturday')
    await expect(day(page, 'weeks', '2026-11-22')).toHaveCount(0)
    // Left and right skip Sunday; up and down keep the weekday; Home and End stay in the columns.
    await day(page, 'weeks', '2026-11-20').click()
    expect(await values(page, 'weeks')).toEqual(['2026-11-20'])
    await page.keyboard.press('ArrowRight')
    await expect(day(page, 'weeks', '2026-11-21')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(day(page, 'weeks', '2026-11-23')).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(day(page, 'weeks', '2026-11-21')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(day(page, 'weeks', '2026-11-28')).toBeFocused()
    await page.keyboard.press('Home')
    await expect(day(page, 'weeks', '2026-11-23')).toBeFocused()
    await page.keyboard.press('End')
    await expect(day(page, 'weeks', '2026-11-28')).toBeFocused()
    // Five working days: no weekend in the month, and the calendar is as narrow as its columns.
    await expect(root(page, 'workdays').getByRole('columnheader')).toHaveCount(
      5,
    )
    await expect(day(page, 'workdays', '2026-11-21')).toHaveCount(0)
    await expect(day(page, 'workdays', '2026-11-20')).toBeVisible()
    // As wide as its columns: the grid holds that many days, not seven (a calendar with words has
    // larger days, so each is measured against its own).
    const columns = (id: string) =>
      root(page, id)
        .locator('.sf-calendar__grid')
        .first()
        .evaluate(
          (el) =>
            el.getBoundingClientRect().width /
            el.querySelector('[data-day]')!.getBoundingClientRect().width,
        )
    expect(await columns('workdays')).toBeCloseTo(5, 0)
    expect(await columns('weeks')).toBeCloseTo(6, 0)
  })

  test('a value on a left-out weekday is not sent, and the words under the days still name it', async ({
    page,
  }) => {
    await load(page)
    await expect(day(page, 'weekend', '2026-11-22')).toHaveCount(0)
    await expect(status(page, 'weekend')).toContainText('22')
    const error = root(page, 'weekend').locator('.sf-calendar-field__error')
    await page.locator('#weekend-submit').click()
    await expect(error).toHaveText('No longer available')
    await expect(page).toHaveURL(/\/calendar\/$/)
    await day(page, 'weekend', '2026-11-23').click()
    await expect(error).toBeHidden()
    await page.locator('#weekend-submit').click()
    await expect(page).toHaveURL(/\?weekend=2026-11-23$/)
  })
})

test.describe("R-184: the page's own words and Clear", () => {
  test('status and clear off leave out the line and Clear; the page says the days itself', async ({
    page,
  }) => {
    await load(page)
    // A Calendar as it comes has both, for comparison.
    await expect(status(page, 'stay')).toBeVisible()
    await expect(
      root(page, 'stay').getByRole('button', { name: 'Clear' }),
    ).toBeVisible()

    await expect(root(page, 'own')).toHaveAttribute('data-enhanced', '')
    await expect(status(page, 'own')).toBeHidden()
    await expect(status(page, 'own')).toBeEmpty()
    await expect(
      root(page, 'own').getByRole('button', { name: 'Clear' }),
    ).toHaveCount(0)
    expect(await selected(page, 'own')).toHaveLength(4)

    // The page's own words, in its own live region, follow each press.
    const said = page.locator('#own-said')
    await expect(said).toHaveAttribute('aria-live', 'polite')
    const words = (start: string, end: string) =>
      page.evaluate(
        ([a, b]) =>
          new Intl.DateTimeFormat('en', {
            weekday: 'short',
            day: 'numeric',
            month: 'numeric',
            timeZone: 'UTC',
          }).formatRange(new Date(`${a}T00:00Z`), new Date(`${b}T00:00Z`)),
        [start, end],
      )
    await expect(said).toHaveText(await words('2026-12-17', '2026-12-20'))
    await day(page, 'own', '2026-12-01').click()
    await day(page, 'own', '2026-12-03').click()
    expect(await values(page, 'own')).toEqual(['2026-12-01', '2026-12-03'])
    await expect(said).toHaveText(await words('2026-12-01', '2026-12-03'))
    await expect(status(page, 'own')).toBeEmpty()
  })

  test("the page's Clear empties it, and the error under the days still shows", async ({
    page,
  }) => {
    await load(page)
    await page.locator('#own-clear').click()
    expect(await values(page, 'own')).toEqual(['', ''])
    expect(await selected(page, 'own')).toEqual([])
    await expect(page.locator('#own-said')).toHaveText('No dates yet')

    // It is required: the form is not sent, and the error shows under the days.
    const error = root(page, 'own').locator('.sf-calendar-field__error')
    await page.locator('#own-submit').click()
    await expect(error).toBeVisible()
    await expect(error).not.toBeEmpty()
    await expect(page).toHaveURL(/\/calendar\/$/)

    await day(page, 'own', '2026-12-01').click()
    await day(page, 'own', '2026-12-03').click()
    await expect(error).toBeHidden()
    await page.locator('#own-submit').click()
    await expect(page).toHaveURL(/\?own-from=2026-12-01&own-to=2026-12-03$/)
  })

  test('the options can change after the Calendar starts', async ({ page }) => {
    await load(page)
    const own = root(page, 'own')
    // Not required here, or there would be no Clear to bring back.
    await own.evaluate((el) => {
      for (const input of el.querySelectorAll('input')) input.required = false
      delete el.dataset.status
      delete el.dataset.clear
    })
    await expect(status(page, 'own')).toBeVisible()
    await expect(status(page, 'own')).not.toBeEmpty()
    await expect(own.getByRole('button', { name: 'Clear' })).toBeVisible()
    await own.evaluate((el) => {
      el.dataset.status = 'off'
      el.dataset.clear = 'off'
    })
    await expect(status(page, 'own')).toBeHidden()
    await expect(status(page, 'own')).toBeEmpty()
    await expect(own.getByRole('button', { name: 'Clear' })).toHaveCount(0)
  })
})

test.describe('R-185: more than one month', () => {
  const titles = (page: Page) =>
    root(page, 'two').locator('.sf-calendar__title')

  test('two months, each its own title and grid, with one range across them', async ({
    page,
  }) => {
    await load(page)
    await expect(titles(page)).toHaveText(['December 2026', 'January 2027'])
    const grids = root(page, 'two').getByRole('grid')
    await expect(grids).toHaveCount(2)
    await expect(grids.nth(1)).toHaveAccessibleName('January 2027')
    await expect(grids.nth(0)).toHaveAttribute('aria-multiselectable', 'true')
    expect(await selected(page, 'two')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
    // One day Tab reaches, in either month.
    await expect(
      root(page, 'two').locator('.sf-calendar__day[tabindex="0"]'),
    ).toHaveCount(1)

    // A press on a complete range starts again; the next, in the other month, ends it.
    await day(page, 'two', '2026-12-30').click()
    await day(page, 'two', '2027-01-05').click()
    expect(await values(page, 'two')).toEqual(['2026-12-30', '2027-01-05'])
    await expect(titles(page)).toHaveText(['December 2026', 'January 2027'])
  })

  test('the arrow keys go from one month into the other; Page Down and the buttons move both', async ({
    page,
  }) => {
    await load(page)
    await day(page, 'two', '2026-12-28').focus()
    await page.keyboard.press('ArrowDown')
    await expect(day(page, 'two', '2027-01-04')).toBeFocused()
    await expect(titles(page)).toHaveText(['December 2026', 'January 2027'])
    await page.keyboard.press('ArrowUp')
    await expect(day(page, 'two', '2026-12-28')).toBeFocused()

    await page.keyboard.press('PageDown')
    await expect(day(page, 'two', '2027-01-28')).toBeFocused()
    await expect(titles(page)).toHaveText(['January 2027', 'February 2027'])

    await move(page, 'two', 'previous').click()
    await expect(titles(page)).toHaveText(['December 2026', 'January 2027'])
    await move(page, 'two', 'previous').click()
    await expect(titles(page)).toHaveText(['November 2026', 'December 2026'])
    // November holds `min`: no earlier month.
    await expect(move(page, 'two', 'previous')).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await move(page, 'two', 'next').click()
    await expect(titles(page)).toHaveText(['December 2026', 'January 2027'])
  })

  test('side by side where there is room, under each other where not', async ({
    page,
  }) => {
    await load(page)
    const boxes = await root(page, 'two')
      .locator('.sf-calendar__month')
      .evaluateAll((all) =>
        all.map((el) => {
          const box = el.getBoundingClientRect()
          return { x: box.x, y: box.y, width: box.width }
        }),
      )
    expect(boxes).toHaveLength(2)
    const [first, second] = boxes as [(typeof boxes)[0], (typeof boxes)[0]]
    if (page.viewportSize()!.width >= 700) {
      expect(second.y).toBeCloseTo(first.y, 0)
      expect(second.x).toBeGreaterThan(first.x + first.width)
    } else {
      expect(second.y).toBeGreaterThan(first.y)
      expect(second.x).toBeCloseTo(first.x, 0)
    }
    // Never wider than the page.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
  })

  test('the number of months can change after the Calendar starts', async ({
    page,
  }) => {
    await load(page)
    await root(page, 'two').evaluate((el) => (el.dataset.months = '1'))
    await expect(titles(page)).toHaveText(['December 2026'])
    await expect(root(page, 'two').getByRole('grid')).toHaveCount(1)
    await root(page, 'two').evaluate((el) => (el.dataset.months = '3'))
    await expect(titles(page)).toHaveText([
      'December 2026',
      'January 2027',
      'February 2027',
    ])
    await root(page, 'two').evaluate((el) => (el.dataset.months = '2'))
    await expect(titles(page)).toHaveText(['December 2026', 'January 2027'])
    // Only the first title is read out as it changes: one month at a press, not two.
    await expect(titles(page).first()).toHaveAttribute('aria-live', 'polite')
    await expect(titles(page).nth(1)).not.toHaveAttribute('aria-live', /.*/)
  })

  test('with weeks, months is left aside: one stretch of weeks', async ({
    page,
  }) => {
    await load(page)
    await root(page, 'two').evaluate((el) => (el.dataset.weeks = '2'))
    await expect(titles(page)).toHaveCount(1)
    await expect(root(page, 'two').getByRole('grid')).toHaveCount(1)
    await expect(root(page, 'two').locator('.sf-calendar')).not.toHaveAttribute(
      'data-months',
      /.*/,
    )
  })
})

test.describe('R-186: with words on its days, one shape for every day', () => {
  /** Each row's days: the top edge of its number and the row's height. */
  const rows = (page: Page, id: string) =>
    root(page, id)
      .locator('.sf-calendar__row:has([data-day])')
      .evaluateAll((all) =>
        all.map((row) => ({
          height: Math.round(row.getBoundingClientRect().height),
          tops: [...row.querySelectorAll('.sf-calendar__number')].map((n) =>
            Math.round(n.getBoundingClientRect().top),
          ),
          days: row.querySelectorAll('[data-day]').length,
        })),
      )

  for (const id of ['weeks', 'delivery', 'stay-words']) {
    test(`every number in a week is on one line, and every week one height (#${id})`, async ({
      page,
    }) => {
      await load(page)
      await expect(root(page, id).locator('.sf-calendar')).toHaveAttribute(
        'data-words',
        '',
      )
      const shown = await rows(page, id)
      expect(shown.length).toBeGreaterThan(2)
      for (const row of shown) {
        // Every day has its number in its own part, words or not.
        expect(row.tops).toHaveLength(row.days)
        expect(new Set(row.tops).size).toBe(1)
      }
      expect(new Set(shown.map((row) => row.height)).size).toBe(1)
    })
  }

  test('the number is at the top start, the word above beside it as a tag, the words under it', async ({
    page,
  }) => {
    await roomy(page)
    await load(page)
    // Days wide enough for the tag beside its number with any font; where it does not fit, the
    // tags go above (R-188).
    await root(page, 'weeks').evaluate((el) =>
      el.style.setProperty('--sf-calendar-words-day-size', '6rem'),
    )
    const first = day(page, 'weeks', '2026-12-14')
    await move(page, 'weeks', 'next').click()
    await expect(first).toBeVisible()
    await expect(
      root(page, 'weeks').locator('.sf-calendar'),
    ).not.toHaveAttribute('data-tags', /.*/)
    const box = async (part: string) =>
      (await first.locator(`.sf-calendar__${part}`).boundingBox())!
    const [cell, number, over, note] = await Promise.all([
      first.boundingBox().then((b) => b!),
      box('number'),
      box('over'),
      box('note'),
    ])
    // Top start: near the day's left and top edges.
    expect(number.x - cell.x).toBeLessThan(16)
    expect(number.y - cell.y).toBeLessThan(16)
    // The tag sits on the number's line, after it, and inside the day.
    expect(over.x).toBeGreaterThanOrEqual(number.x + number.width - 1)
    expect(
      Math.abs(over.y + over.height / 2 - (number.y + number.height / 2)),
    ).toBeLessThan(6)
    expect(over.x + over.width).toBeLessThanOrEqual(cell.x + cell.width + 0.5)
    expect(
      await style(first.locator('.sf-calendar__over'), 'background-color'),
    ).not.toBe('rgba(0, 0, 0, 0)')
    // The words start under the number (and the tag), at its start.
    expect(note.y).toBeGreaterThanOrEqual(
      Math.max(number.y + number.height, over.y + over.height) - 1,
    )
    expect(Math.abs(note.x - number.x)).toBeLessThan(2)
    // The name keeps every word.
    await expect(first).toHaveAccessibleName(/first, by 14:00/)
  })

  test('long words stop at two lines, and the day keeps its height; its name keeps them whole', async ({
    page,
  }) => {
    await roomy(page)
    await load(page)
    const long =
      'delivery only between eight in the morning and noon, ring twice'
    await root(page, 'stay-words').evaluate((el, note) => {
      el.dataset.days = JSON.stringify({ '2026-12-15': { note } })
    }, long)
    const target = day(page, 'stay-words', '2026-12-15')
    await expect(target).toHaveAccessibleName(new RegExp(long))
    const note = target.locator('.sf-calendar__note')
    const lineHeight = parseFloat(await style(note, 'line-height'))
    const height = (await note.boundingBox())!.height
    expect(height).toBeLessThanOrEqual(2 * lineHeight + 1)
    const plain = day(page, 'stay-words', '2026-12-14')
    expect(Math.round((await target.boundingBox())!.height)).toBe(
      Math.round((await plain.boundingBox())!.height),
    )
  })

  test('today is an underline on its number', async ({ page }) => {
    await load(page)
    const today = day(page, 'weeks', TODAY)
    await expect(today).toHaveAttribute('aria-current', 'date')
    expect(
      await style(
        today.locator('.sf-calendar__number'),
        'text-decoration-line',
      ),
    ).toContain('underline')
    expect(
      await today.evaluate((el) => getComputedStyle(el, '::after').content),
    ).toBe('none')
  })

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`a range's ends and the days between keep their words readable (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await roomy(page)
      await load(page)
      const start = day(page, 'stay-words', '2026-12-12')
      const between = day(page, 'stay-words', '2026-12-15')
      const end = day(page, 'stay-words', '2026-12-18')
      await expect(start).toHaveAttribute('data-range', 'start')
      await expect(end).toHaveAttribute('data-range', 'end')
      await expect(between).toHaveAttribute('data-range', 'between')
      for (const cell of [start, between, end]) {
        const ground = await painted(cell, 'background-color')
        const words = await painted(cell.locator('.sf-calendar__note'), 'color')
        expect(contrast(words, ground)).toBeGreaterThanOrEqual(4.5)
      }
      // The ends join the days between: square on the side where the range goes on.
      expect(await style(start, 'border-top-right-radius')).toBe('0px')
      expect(await style(end, 'border-top-left-radius')).toBe('0px')
      // The fill runs on with no gap between the days of a week.
      const [a, b] = await Promise.all([
        day(page, 'stay-words', '2026-12-14').boundingBox(),
        between.boundingBox(),
      ])
      expect(Math.abs(a!.x + a!.width - b!.x)).toBeLessThan(1)
    })
  }

  test('a calendar with no words keeps its smaller days', async ({ page }) => {
    await load(page)
    await expect(
      root(page, 'stay').locator('.sf-calendar'),
    ).not.toHaveAttribute('data-words', /.*/)
    // The touch target, 44px by default.
    const height = (await day(page, 'stay', '2026-12-15').boundingBox())!.height
    expect(Math.round(height)).toBeLessThanOrEqual(45)
    // With a day's words added later, it takes the larger days.
    await root(page, 'stay').evaluate((el) => {
      el.dataset.days = JSON.stringify({ '2026-12-15': { note: 'quiet' } })
    })
    await expect(root(page, 'stay').locator('.sf-calendar')).toHaveAttribute(
      'data-words',
      '',
    )
  })

  test.describe('on a narrow calendar', () => {
    const narrow = (page: Page) =>
      page.setViewportSize({ width: 375, height: 812 })

    test('a day with words shows a dot, and the words are listed in full under the days', async ({
      page,
    }) => {
      await narrow(page)
      await load(page)
      const calendar = root(page, 'stay-words').locator('.sf-calendar')
      await expect(calendar).toHaveAttribute('data-narrow', '')
      const first = day(page, 'stay-words', '2026-12-12')
      // The words are not in the day, but its name keeps them.
      await expect(first.locator('.sf-calendar__note')).toBeHidden()
      await expect(first.locator('.sf-calendar__over')).toBeHidden()
      await expect(first).toHaveAccessibleName(/first, check-in 15:00/)
      // A dot on a day with words, none on a day without.
      const dot = (cell: Locator) =>
        cell.evaluate((el) => getComputedStyle(el, '::before').content)
      expect(await dot(first)).not.toBe('none')
      expect(await dot(day(page, 'stay-words', '2026-12-13'))).toBe('none')
      // The list: each day with words, in order, its word above as a tag; a closed day struck.
      const list = calendar.locator('.sf-calendar__words')
      await expect(list).toBeVisible()
      await expect(list).toHaveAttribute('aria-hidden', 'true')
      await expect(list.locator('dt')).toHaveCount(4)
      await expect(list.locator('dd').first()).toHaveText(
        'first check-in 15:00',
      )
      await expect(list.locator('dd').nth(2)).toHaveText('full')
      expect(
        await style(list.locator('dt').nth(2), 'text-decoration-line'),
      ).toContain('line-through')
      // Inside the calendar, under the days, and nothing wider than the page.
      const grid = (await calendar.locator('.sf-calendar__grid').boundingBox())!
      const box = (await list.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(grid.y + grid.height - 1)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(375)
    })

    test('numbers stay on one line, every week one height, and the days are shorter', async ({
      page,
    }) => {
      await narrow(page)
      await load(page)
      const shown = await rows(page, 'stay-words')
      for (const row of shown) expect(new Set(row.tops).size).toBe(1)
      expect(new Set(shown.map((row) => row.height)).size).toBe(1)
      expect(shown[0]!.height).toBeLessThan(70)
    })

    test('the list follows the days shown, and the calendar turns wide again with room', async ({
      page,
    }) => {
      await narrow(page)
      await load(page)
      const calendar = root(page, 'weeks').locator('.sf-calendar')
      const list = calendar.locator('.sf-calendar__words')
      // The first three weeks have no words; the next three do.
      await move(page, 'weeks', 'next').click()
      await expect(list.locator('dt')).not.toHaveCount(0)
      await expect(list.locator('dt').first()).toContainText('14')
      // With room again, the words go back into the days and the list goes.
      await roomy(page)
      await expect(calendar).not.toHaveAttribute('data-narrow', /.*/)
      await expect(list).toBeHidden()
      await expect(
        day(page, 'weeks', '2026-12-14').locator('.sf-calendar__note'),
      ).toBeVisible()
    })

    test('a calendar without words is never marked narrow', async ({
      page,
    }) => {
      await narrow(page)
      await load(page)
      await expect(
        root(page, 'stay').locator('.sf-calendar'),
      ).not.toHaveAttribute('data-narrow', /.*/)
    })
  })
})

test.describe('R-188: a delivery-day picker that reads clearly', () => {
  const usable = (page: Page) => day(page, 'delivery-cs', '2026-12-15')
  const closed = (page: Page) => day(page, 'delivery-cs', '2026-12-17')
  const transparent = 'rgba(0, 0, 0, 0)'

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`a day that can be chosen takes the project's edge and fill (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme })
      await roomy(page)
      await load(page)
      // The tokens as the section sets them, resolved by an element of its own.
      const [edge, fill] = await page
        .locator('.delivery-cs')
        .evaluate((section) => {
          const probe = section.appendChild(document.createElement('i'))
          probe.style.cssText =
            'border: 1px solid var(--sf-calendar-day-border-color); background: var(--sf-calendar-day-bg)'
          const found = getComputedStyle(probe)
          const both = [found.borderTopColor, found.backgroundColor]
          probe.remove()
          return both
        })
      expect(edge).not.toBe(transparent)
      expect(await style(usable(page), 'border-top-color')).toBe(edge)
      expect(await style(usable(page), 'background-color')).toBe(fill)
      // A closed day keeps none, and a calendar without the tokens neither.
      expect(await style(closed(page), 'border-top-color')).toBe(transparent)
      expect(await style(closed(page), 'background-color')).toBe(transparent)
      expect(
        await style(day(page, 'weeks', '2026-11-17'), 'border-top-color'),
      ).toBe(transparent)
      // A chosen day is filled as chosen, not with the project's fill.
      await usable(page).click()
      await expect(usable(page)).toHaveAttribute('aria-selected', 'true')
      expect(await style(usable(page), 'background-color')).not.toBe(fill)
    })
  }

  test('in forced colours, the days keep no edge of their own', async ({
    page,
  }, info) => {
    test.skip(
      info.project.name.includes('webkit'),
      "Playwright's WebKit does not apply forced colours",
    )
    await page.emulateMedia({ forcedColors: 'active' })
    await load(page)
    expect(await style(usable(page), 'border-top-color')).toBe(
      await style(closed(page), 'border-top-color'),
    )
  })

  test('a tag that does not fit beside its number goes above it, whole, and the numbers line up', async ({
    page,
  }) => {
    await roomy(page)
    await load(page)
    const calendar = root(page, 'delivery-cs').locator('.sf-calendar')
    await expect(calendar).toHaveAttribute('data-tags', 'above')
    const first = day(page, 'delivery-cs', '2026-12-14')
    const tag = first.locator('.sf-calendar__over')
    const [cell, over, number] = await Promise.all([
      first.boundingBox(),
      tag.boundingBox(),
      first.locator('.sf-calendar__number').boundingBox(),
    ])
    // Above the number, at the day's start, and not cut.
    expect(over!.y + over!.height).toBeLessThanOrEqual(number!.y + 1)
    expect(Math.abs(over!.x - number!.x)).toBeLessThan(2)
    expect(over!.x + over!.width).toBeLessThanOrEqual(
      cell!.x + cell!.width + 0.5,
    )
    expect(
      await tag.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true)
    // Every number of the week on one line, tag or not.
    const tops = await root(page, 'delivery-cs')
      .locator('.sf-calendar__row:has([data-day]) >> nth=0')
      .locator('.sf-calendar__number')
      .evaluateAll((all) =>
        all.map((n) => Math.round(n.getBoundingClientRect().top)),
      )
    expect(new Set(tops).size).toBe(1)
    // A tag that fits stays beside its number.
    await expect(
      root(page, 'weeks').locator('.sf-calendar'),
    ).not.toHaveAttribute('data-tags', /.*/)
  })

  test('a tag cut by less than a pixel goes above its number too (SUB-102)', async ({
    page,
  }) => {
    await roomy(page)
    await load(page)
    const host = root(page, 'delivery')
    await expect(day(page, 'delivery', '2026-12-14')).toBeVisible()
    // Narrower days in quarter pixels: a tag is whole beside its number, or above it; never cut
    // beside it, where it would show "…".
    const steps = await host.evaluate(async (el) => {
      const calendar = el.querySelector<HTMLElement>('.sf-calendar')!
      const frame = () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        )
      const measure = (size: number) => {
        const tag = el.querySelector<HTMLElement>(
          '[data-day="2026-12-14"] .sf-calendar__over',
        )!
        const words = document.createRange()
        words.selectNodeContents(tag)
        const style = getComputedStyle(tag)
        const room =
          tag.getBoundingClientRect().width -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight)
        const above = calendar.dataset.tags === 'above'
        const over = words.getBoundingClientRect().width - room
        return { size, above, over, cut: !above && over > 1 / 64 }
      }
      const found: ReturnType<typeof measure>[] = []
      for (let size = 80; size >= 70; size -= 0.25) {
        el.style.setProperty('--sf-calendar-words-day-size', `${size}px`)
        await frame()
        // The script moves the tags after the browser has laid out the new size, on a busy machine
        // later than two frames. One that stays cut still counts.
        for (let i = 0; i < 30 && measure(size).cut; i++) await frame()
        found.push(measure(size))
      }
      el.style.removeProperty('--sf-calendar-words-day-size')
      return found
    })
    expect(steps.filter((step) => step.cut)).toEqual([])
    // Both layouts were met on the way: beside with room, above without.
    expect(steps.some((step) => !step.above)).toBe(true)
    expect(steps.some((step) => step.above)).toBe(true)
  })

  test('the words under a number wrap between words only; a word wider than the day is listed whole', async ({
    page,
  }) => {
    await roomy(page)
    await load(page)
    const calendar = root(page, 'delivery-cs').locator('.sf-calendar')
    const note = closed(page).locator('.sf-calendar__note')
    expect(await style(note, 'overflow-wrap')).toBe('normal')
    expect(await style(note, 'word-break')).toBe('normal')
    expect(
      await note.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true)
    await expect(calendar).not.toHaveAttribute('data-narrow', /.*/)
    // A word too wide for the day: the dot and the list, where it is whole.
    const set = (text: string) =>
      root(page, 'delivery-cs').evaluate((el, note) => {
        el.dataset.days = JSON.stringify({
          '2026-12-17': { closed: true, note },
        })
      }, text)
    await set('nedoručujeme')
    await expect(calendar).toHaveAttribute('data-narrow', '')
    await expect(calendar.locator('.sf-calendar__words dd')).toHaveText(
      'nedoručujeme',
    )
    await expect(closed(page)).toHaveAccessibleName(/nedoručujeme/)
    // With words that fit again, the words are back in the days.
    await set('nevozíme')
    await expect(calendar).not.toHaveAttribute('data-narrow', /.*/)
    await expect(note).toBeVisible()
  })

  test('today={false} leaves out the Today button', async ({ page }) => {
    await load(page)
    const today = (id: string) =>
      root(page, id).locator('.sf-calendar__action').first()
    await expect(today('delivery-cs')).toBeHidden()
    await expect(today('weeks')).toBeVisible()
    // Also when switched after the Calendar starts, and back.
    await root(page, 'weeks').evaluate((el) => {
      el.dataset.today = 'off'
    })
    await expect(today('weeks')).toBeHidden()
    await root(page, 'weeks').evaluate((el) => {
      delete el.dataset.today
    })
    await expect(today('weeks')).toBeVisible()
  })

  test('a weeks title names the months where the language writes a short month as a number', async ({
    page,
  }) => {
    await load(page)
    await expect(title(page, 'delivery-cs')).toHaveText('prosinec 2026')
    await move(page, 'delivery-cs', 'next').click()
    await expect(title(page, 'delivery-cs')).toHaveText(
      /^prosinec 2026\s?–\s?leden 2027$/,
    )
    // English keeps the first and last day, the month short.
    await expect(title(page, 'weeks')).toHaveText(/Nov/)
  })
})

/** axe's label-in-name rule (WCAG 2.5.3) on the days of these calendars: the days it fails. */
async function labelInName(page: Page, ids: string[]) {
  if (!(await page.evaluate(() => 'axe' in window))) {
    await page.addScriptTag({
      path: createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
    })
  }
  return page.evaluate(async (ids) => {
    const { axe } = window as unknown as {
      axe: {
        run: (
          context: unknown,
          options: unknown,
        ) => Promise<{ violations: { nodes: { target: string[] }[] }[] }>
      }
    }
    const result = await axe.run(
      { include: ids.map((id) => [`#${id}`]) },
      { runOnly: { type: 'rule', values: ['label-content-name-mismatch'] } },
    )
    return result.violations.flatMap((v) => v.nodes.map((n) => n.target[0]))
  }, ids)
}

test.describe('R-189: a day with words is named by what it shows first', () => {
  const WORDED = ['delivery', 'gone', 'stay-words', 'delivery-cs']

  test("its days pass axe's label-in-name check, with the tag beside the number and above it", async ({
    page,
  }) => {
    await roomy(page)
    await load(page)
    // Both layouts are checked: English tags beside their numbers (on wider days, whatever the
    // fonts), Czech ones above.
    await root(page, 'delivery').evaluate((el: HTMLElement) =>
      el.style.setProperty('--sf-calendar-words-day-size', '6rem'),
    )
    await expect(
      root(page, 'delivery').locator('.sf-calendar'),
    ).not.toHaveAttribute('data-tags', /.*/)
    const tags = await page.evaluate(() =>
      ['delivery', 'delivery-cs'].map(
        (id) =>
          document.querySelector<HTMLElement>(`#${id} .sf-calendar`)!.dataset
            .tags ?? '',
      ),
    )
    expect(tags).toEqual(['', 'above'])
    // No name checks of Playwright's here (the tests above have them): in Firefox, the page
    // crashes when they and axe run on the same page.
    expect(await labelInName(page, WORDED)).toEqual([])
    // The check finds the problem it guards against: named date first, as before, a day fails.
    await page.evaluate(() => {
      const first = document.querySelector('#delivery [data-day="2026-12-14"]')!
      first.setAttribute(
        'aria-label',
        'Monday, December 14, 2026, first, by 14:00',
      )
    })
    expect(await labelInName(page, ['delivery'])).not.toEqual([])
  })
})

test.describe('R-190: Tab reaches the chosen day, however it was chosen', () => {
  test('a value set after the calendar was drawn takes the Tab stop from today', async ({
    page,
  }) => {
    await load(page)
    const today = day(page, 'weeks', TODAY)
    await expect(today).toHaveAttribute('tabindex', '0')
    // As a parent's state that chooses a day a moment later: the native field changes.
    await root(page, 'weeks')
      .locator('input[name="weeks"]')
      .evaluate((input: HTMLInputElement) => {
        input.value = '2026-11-25'
        input.dispatchEvent(new Event('change', { bubbles: true }))
      })
    const chosen = day(page, 'weeks', '2026-11-25')
    await expect(chosen).toHaveAttribute('aria-selected', 'true')
    await expect(chosen).toHaveAttribute('tabindex', '0')
    await expect(today).toHaveAttribute('tabindex', '-1')
    await root(page, 'weeks')
      .getByRole('button', { name: 'Later weeks' })
      .focus()
    await page.keyboard.press('Tab')
    await expect(chosen).toBeFocused()
  })

  test("a day focused by a script's focus() is where the arrows go on from", async ({
    page,
  }) => {
    await load(page)
    const focused = day(page, 'weeks', '2026-11-18')
    await focused.evaluate((el: HTMLElement) => el.focus())
    await expect(focused).toHaveAttribute('tabindex', '0')
    await expect(day(page, 'weeks', TODAY)).toHaveAttribute('tabindex', '-1')
    await page.keyboard.press('ArrowRight')
    await expect(day(page, 'weeks', '2026-11-19')).toBeFocused()
  })

  test("a range's end the user just pressed keeps the Tab stop", async ({
    page,
  }) => {
    await load(page)
    await day(page, 'stay', '2026-12-20').click()
    const end = day(page, 'stay', '2026-12-23')
    await end.click()
    await expect(end).toHaveAttribute('aria-selected', 'true')
    await expect(end).toHaveAttribute('tabindex', '0')
    await expect(day(page, 'stay', '2026-12-20')).toHaveAttribute(
      'tabindex',
      '-1',
    )
  })
})
