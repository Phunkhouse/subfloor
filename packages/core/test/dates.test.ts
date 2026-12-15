import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  clampDay,
  daysInMonth,
  daysIntoWeek,
  formatDays,
  isDay,
  monthIsNumber,
  orderOf,
  parseDay,
  today,
  weekday,
  weekStartOf,
  writeDay,
} from '../src/dates'

// R-64 to R-66. The browsers' own languages are tested in date-field.spec.ts.

describe('days as text', () => {
  it('knows which days exist', () => {
    for (const day of ['2026-11-30', '2028-02-29', '2000-02-29', '0001-01-01'])
      expect(isDay(day), day).toBe(true)
    for (const text of [
      '2026-02-29',
      '1900-02-29',
      '2026-11-31',
      '2026-13-01',
      '2026-1-1',
      '0000-01-01',
      '2026-11-30T00:00',
      'soon',
      '',
      null,
      undefined,
    ])
      expect(isDay(text), String(text)).toBe(false)
  })

  it('adds days over months, years and leap days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2026-11-30', 7)).toBe('2026-12-07')
    // Where the clocks change, in a zone that has it: still one day.
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30')
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26')
    expect(addDays('0099-12-31', 1)).toBe('0100-01-01')
    expect(addDays('9999-12-31', 1)).toBe('9999-12-31')
    expect(addDays('0001-01-01', -1)).toBe('0001-01-01')
  })

  it('adds months, and stays in a shorter one', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29')
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28')
    expect(addMonths('2026-11-30', 2)).toBe('2027-01-30')
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28')
    expect(addMonths('9999-12-01', 1)).toBe('9999-12-31')
    expect(addMonths('0001-01-01', -1)).toBe('0001-01-01')
  })

  it('knows month lengths and weekdays', () => {
    expect(daysInMonth('2026-02-10')).toBe(28)
    expect(daysInMonth('2028-02-10')).toBe(29)
    expect(daysInMonth('2026-12-31')).toBe(31)
    expect(weekday('2026-11-30')).toBe(1)
    expect(weekday('2026-11-29')).toBe(7)
    expect(daysIntoWeek('2026-11-29', 1)).toBe(6)
    expect(daysIntoWeek('2026-11-29', 7)).toBe(0)
    expect(daysIntoWeek('2026-11-30', 6)).toBe(2)
  })

  it('keeps a day within limits, and ignores limits that are not days', () => {
    expect(clampDay('2026-11-30', '2026-12-05')).toBe('2026-12-05')
    expect(clampDay('2026-11-30', null, '2026-11-05')).toBe('2026-11-05')
    expect(clampDay('2026-11-30', '2026-11-01', '2026-12-01')).toBe(
      '2026-11-30',
    )
    expect(clampDay('2026-11-30', 'soon', '')).toBe('2026-11-30')
  })

  it('takes today from the visitor’s clock, not from UTC', () => {
    expect(today(new Date(2026, 10, 30, 0, 5))).toBe('2026-11-30')
    expect(today(new Date(2026, 10, 30, 23, 55))).toBe('2026-11-30')
  })
})

describe('days in a language', () => {
  it('writes a range of days as one stretch, and one day as itself (R-174)', () => {
    const long = { day: 'numeric', month: 'long', year: 'numeric' } as const
    // ICU's spaces around the dash differ between versions (thin or none).
    const days = (start: string, end: string) =>
      formatDays(start, end, 'en-GB', long).replace(/\s/g, ' ')
    expect(days('2026-12-12', '2026-12-18')).toMatch(
      /^12 ?– ?18 December 2026$/,
    )
    expect(days('2026-12-28', '2027-01-02')).toBe(
      '28 December 2026 – 2 January 2027',
    )
    expect(days('2026-12-20', '2026-12-20')).toBe('20 December 2026')
  })

  it('knows the languages that write a short month as a number (SUB-101)', () => {
    expect(monthIsNumber('cs')).toBe(true)
    expect(monthIsNumber('sk')).toBe(true)
    expect(monthIsNumber('en')).toBe(false)
    expect(monthIsNumber('de')).toBe(false)
    expect(monthIsNumber('pl')).toBe(false)
  })

  it('writes them in its order, with digits that everyone can type', () => {
    expect(writeDay('2026-11-30', 'cs')).toBe('30. 11. 2026')
    expect(writeDay('2026-11-30', 'en-GB')).toBe('30/11/2026')
    expect(writeDay('2026-11-30', 'en-US')).toBe('11/30/2026')
    expect(writeDay('2026-11-30', 'ar-EG')).toBe('30/11/2026')
    expect(orderOf('en-US')).toEqual(['month', 'day', 'year'])
    expect(orderOf('ja')).toEqual(['year', 'month', 'day'])
  })

  it('reads back what it writes', () => {
    for (const language of [
      'cs',
      'en-GB',
      'en-US',
      'de',
      'fr-CA',
      'ar-EG',
      'fa',
      'th',
      'ja',
      'ko',
      'hu',
      'sv',
      'lt',
      'nl',
    ])
      for (const day of ['2026-11-30', '2028-02-29', '2026-01-02'])
        expect(parseDay(writeDay(day, language), language), language).toBe(day)
  })

  it('reads what people type', () => {
    for (const text of [
      '30.11.2026',
      '30. 11. 2026',
      ' 30/11/2026 ',
      '30-11-2026',
      '30 11 2026',
      '2026-11-30',
      '2026/11/30',
      '٣٠/١١/٢٠٢٦',
    ])
      expect(parseDay(text, 'cs'), text).toBe('2026-11-30')
    expect(parseDay('1.2.2026', 'cs')).toBe('2026-02-01')
    expect(parseDay('1/2/2026', 'en-US')).toBe('2026-01-02')
  })

  it('does not guess', () => {
    for (const text of [
      '',
      'tomorrow',
      '30. listopadu 2026',
      '30.11.',
      '30.11.26',
      '31.11.2026',
      '29.2.2026',
      '30.13.2026',
      '30.11.2026 10',
      '030.11.2026',
      '30112026',
      '1.1.0000',
    ])
      expect(parseDay(text, 'cs'), text).toBeNull()
  })

  it('works in a language that the browser does not know', () => {
    expect(isDay(parseDay('2026-11-30', 'not a language'))).toBe(true)
    expect(writeDay('2026-11-30', 'not a language')).toContain('2026')
    expect(weekStartOf('not a language')).toBe(1)
    expect(weekStartOf('cs')).toBe(1)
    expect(weekStartOf('en-US')).toBe(7)
  })
})
