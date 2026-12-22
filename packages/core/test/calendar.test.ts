// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createMonth, type MonthView } from '../src/calendar'

// R-202: every month there can be is drawn, once. The calendar is otherwise tested in the browser.

beforeEach(() => {
  // A loop that never ends would hang the whole run: it fails here instead. Counted where a day
  // becomes the next, as such a loop need not draw anything.
  const { setUTCDate } = Date.prototype
  let left = 5000
  vi.spyOn(Date.prototype, 'setUTCDate').mockImplementation(function (
    this: Date,
    date: number,
  ) {
    if (left-- === 0) throw new Error('The calendar keeps drawing')
    return setUTCDate.call(this, date)
  })
})
afterEach(() => vi.restoreAllMocks())

function show(selected: string, more: Partial<MonthView> = {}) {
  const month = createMonth(() => {})
  month.show({
    language: 'en-GB',
    labels: {
      previous: 'Previous month',
      next: 'Next month',
      today: 'Today',
      clear: 'Clear',
    },
    selected,
    min: '',
    max: '',
    weekStart: 1,
    clearable: false,
    ...more,
  })
  const all = (selector: string) => [
    ...month.element.querySelectorAll<HTMLElement>(selector),
  ]
  return {
    days: () => all('[data-day]').map((day) => day.dataset.day),
    titles: () => all('.sf-calendar__title').map((title) => title.textContent),
    /** The cells of each week, without the names of the days. */
    weeks: () =>
      all('.sf-calendar__row')
        .slice(1)
        .map((week) => [...week.children].map((cell) => cell.textContent)),
    previous: all('.sf-calendar__move')[0]!,
    next: all('.sf-calendar__move')[1]!,
  }
}

it('draws December 9999 with its last day once, and goes back from it', () => {
  const { days, weeks, titles, previous, next } = show('9999-12-01')
  expect(days()).toHaveLength(31)
  expect(days().at(-1)).toBe('9999-12-31')
  expect(weeks()[0]).toEqual(['', '', '1', '2', '3', '4', '5'])
  expect(weeks().at(-1)).toEqual(['27', '28', '29', '30', '31', '', ''])
  expect(next.getAttribute('aria-disabled')).toBe('true')
  previous.click()
  expect(titles()).toEqual(['November 9999'])
  expect(days()).toHaveLength(30)
})

it('draws it as the last of several months, also when it has the chosen day', () => {
  for (const selected of ['9999-12-31', '9999-10-05']) {
    const { days, titles, previous } = show(selected, { months: 3 })
    expect(titles()).toEqual(['October 9999', 'November 9999', 'December 9999'])
    expect(days()).toHaveLength(92)
    expect(new Set(days()).size).toBe(92)
    previous.click()
    expect(titles()[0]).toBe('September 9999')
  }
})

it('draws it without the column of its last day, a Friday', () => {
  const { days, weeks } = show('9999-12-31', { weekdays: [1, 2, 3, 4] })
  expect(days().at(-1)).toBe('9999-12-30')
  expect(weeks().at(-1)).toEqual(['27', '28', '29', '30'])
})

it('draws it in weeks', () => {
  const { days } = show('9999-12-31', { weeks: 2 })
  expect(days().filter((day) => day === '9999-12-31')).toHaveLength(1)
})

it('draws January of the year 1 under the right weekdays', () => {
  // A Monday: with weeks from Sunday, one empty cell comes before it.
  const { days, weeks } = show('0001-01-01', { weekStart: 7 })
  expect(days()).toHaveLength(31)
  expect(weeks()[0]).toEqual(['', '1', '2', '3', '4', '5', '6'])
})

// R-206: each day needs a number and a name, in the same few formats.
it('makes its date formats once, not for each day or each month drawn', () => {
  // A language of its own: the other tests have used en-GB.
  const { days, next, previous } = show('2026-12-12', {
    language: 'en-NZ',
    months: 2,
  })
  const make = vi.spyOn(Intl, 'DateTimeFormat')
  next.click()
  expect(days()[0]).toBe('2027-01-01')
  previous.click()
  expect(days()[0]).toBe('2026-12-01')
  expect(make).not.toHaveBeenCalled()
})
