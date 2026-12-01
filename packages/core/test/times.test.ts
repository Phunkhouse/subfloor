import { describe, expect, it } from 'vitest'
import {
  isAllowed,
  minutesOf,
  minuteStepOf,
  parseTime,
  partsOf,
  writeHour,
  writeTime,
} from '../src/times'

// R-70 to R-73. The browsers' own languages are tested in time-field.spec.ts.

describe('times as text', () => {
  it('knows which times there are, also with seconds', () => {
    expect(partsOf('00:00')).toEqual({ hour: 0, minute: 0 })
    expect(partsOf('23:59')).toEqual({ hour: 23, minute: 59 })
    expect(partsOf('14:30:15')).toEqual({ hour: 14, minute: 30 })
    expect(partsOf('14:30:15.123')).toEqual({ hour: 14, minute: 30 })
    for (const text of ['24:00', '14:60', '9:05', '14:30:60', 'soon', '', null])
      expect(partsOf(text), String(text)).toBe(null)
  })

  it('keeps to its limits, and ignores those that are no time', () => {
    expect(isAllowed('09:00', '09:00', '17:00')).toBe(true)
    expect(isAllowed('17:00', '09:00', '17:00')).toBe(true)
    expect(isAllowed('08:59', '09:00')).toBe(false)
    expect(isAllowed('17:01', '', '17:00')).toBe(false)
    expect(isAllowed('03:00', 'soon', '')).toBe(true)
    expect(isAllowed('09:00', '09:00:00')).toBe(true)
    expect(isAllowed('09:00', '09:00:30')).toBe(false)
    expect(isAllowed('09:00', '', '09:00:30')).toBe(true)
  })

  it('goes over midnight when the first limit is after the last', () => {
    for (const time of ['22:00', '23:59', '00:00', '06:00'])
      expect(isAllowed(time, '22:00', '06:00'), time).toBe(true)
    for (const time of ['06:01', '12:00', '21:59'])
      expect(isAllowed(time, '22:00', '06:00'), time).toBe(false)
  })

  it('has minutes by step, with the one of the value in its place', () => {
    expect(minutesOf(15)).toEqual([0, 15, 30, 45])
    expect(minutesOf(15, 37)).toEqual([0, 15, 30, 37, 45])
    expect(minutesOf(15, 30)).toEqual([0, 15, 30, 45])
    expect(minutesOf(60)).toEqual([0])
    expect(minutesOf(1)).toHaveLength(60)
    expect(minutesOf(25)).toEqual([0, 25, 50])
  })

  it('takes whole steps from 1 to 60, otherwise 5', () => {
    expect(minuteStepOf('1')).toBe(1)
    expect(minuteStepOf('60')).toBe(60)
    for (const value of [undefined, '', '0', '-5', '61', '2.5', 'soon'])
      expect(minuteStepOf(value), String(value)).toBe(5)
  })
})

describe('writing', () => {
  it('follows the language, without marks or special spaces', () => {
    expect(writeTime('14:30', 'cs')).toBe('14:30')
    expect(writeTime('14:30', 'en-US')).toBe('2:30 PM')
    expect(writeTime('00:05', 'en-US')).toBe('12:05 AM')
    expect(writeTime('14:30', 'fr-CA')).toBe('14 h 30')
    expect(writeTime('14:30', 'ar-EG')).toBe('2:30 م')
    // Seconds are not shown.
    expect(writeTime('14:30:15', 'cs')).toBe('14:30')
    expect(writeTime('soon', 'cs')).toBe('')
    expect(writeTime('14:30', 'not a language')).toMatch(/30/)
  })

  it('writes the hours of the list', () => {
    expect(writeHour(9, 'cs')).toBe('09')
    expect(writeHour(0, 'cs')).toBe('00')
    expect(writeHour(0, 'en-US')).toBe('12 AM')
    expect(writeHour(14, 'en-US')).toBe('2 PM')
    expect(writeHour(14, 'ko')).toBe('오후 2')
  })
})

describe('reading', () => {
  it('reads every time that it writes, in many languages', () => {
    for (const language of [
      ...['cs', 'de', 'fi', 'fr', 'fr-CA', 'bg', 'da', 'ja', 'zh-CN', 'fa'],
      ...['en-US', 'en-GB', 'ar-EG', 'ko', 'zh-TW', 'es-CO', 'hi', 'el', 'sq'],
      ...['am', 'ta', 'en-US-u-hc-h23', 'ja-u-hc-h11', 'en-u-hc-h24'],
    ])
      for (let hour = 0; hour < 24; hour++)
        for (const minute of ['00', '05', '37']) {
          const time = `${String(hour).padStart(2, '0')}:${minute}`
          const written = writeTime(time, language)
          expect(parseTime(written, language), `${language} ${written}`).toBe(
            time,
          )
        }
  })

  it('reads 24 hours, also without a colon or minutes', () => {
    for (const [text, time] of [
      ['14:30', '14:30'],
      ['14.30', '14:30'],
      [' 9:05 ', '09:05'],
      ['1430', '14:30'],
      ['930', '09:30'],
      ['14', '14:00'],
      ['0', '00:00'],
      ['14h30', '14:30'],
      ['١٤:٣٠', '14:30'],
      ['۱۴:۳۰', '14:30'],
    ] as const)
      expect(parseTime(text, 'cs'), text).toBe(time)
  })

  it('reads AM and PM in any language', () => {
    for (const language of ['en-US', 'cs', 'ko'])
      for (const [text, time] of [
        ['2:30 pm', '14:30'],
        ['2:30PM', '14:30'],
        ['2:30 p.m.', '14:30'],
        ['2 p', '14:00'],
        ['230pm', '14:30'],
        ['12 am', '00:00'],
        ['12:15 pm', '12:15'],
      ] as const)
        expect(parseTime(text, language), `${language} ${text}`).toBe(time)
  })

  it('does not guess between AM and PM', () => {
    for (const text of ['2:30', '02:30', '12:00', '9', '930', '2h30'])
      expect(parseTime(text, 'en-US'), text).toBe(null)
    for (const [text, time] of [
      ['14:30', '14:30'],
      ['0:15', '00:15'],
      ['00:15', '00:15'],
      ['1430', '14:30'],
    ] as const)
      expect(parseTime(text, 'en-US'), text).toBe(time)
  })

  it('refuses what is no time', () => {
    for (const text of [
      ...['', 'soon', '24:00', '14:60', '14:3', '14:300', '14:30:15', '25'],
      ...['-5:00', '14-30', '1.4.30', '14:30 pm', '0:30 am', '13 pm', '14305'],
      ...['2:30 xm', '1430:15', 'at 14:30', '2026-11-30'],
    ])
      for (const language of ['cs', 'en-US'])
        expect(parseTime(text, language), `${language} ${text}`).toBe(null)
  })
})
