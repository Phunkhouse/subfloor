import { afterEach, describe, expect, it, vi } from 'vitest'
import { dateFormat, KEPT } from '../src/date-formats'
import { formatDay, formatDays, monthIsNumber, writeDay } from '../src/dates'
import { writeHour, writeTime } from '../src/times'

// R-206. That a calendar draws from these is in calendar.test.ts.

const Real = Intl.DateTimeFormat
/** Counts the formats made from here on. */
function countMade() {
  const made = vi.fn()
  vi.stubGlobal('Intl', {
    ...Object.fromEntries(
      Object.getOwnPropertyNames(Intl).map((name) => [
        name,
        Intl[name as keyof typeof Intl],
      ]),
    ),
    DateTimeFormat: class extends Real {
      constructor(...given: ConstructorParameters<typeof Real>) {
        made()
        super(...given)
      }
    },
  })
  return made
}
afterEach(() => vi.unstubAllGlobals())

const LANGUAGES = [
  'en',
  'cs',
  'de',
  'ja',
  'ar-EG',
  'fa',
  'he',
  'th',
  'hi-IN-u-nu-deva',
  'th-TH-u-ca-buddhist',
  'not a language',
]
const OPTIONS: Intl.DateTimeFormatOptions[] = [
  { day: 'numeric' },
  { weekday: 'short' },
  { month: 'long', year: 'numeric' },
  { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
]
const fresh = (language: string, options: Intl.DateTimeFormatOptions) => {
  const all = { ...options, timeZone: 'UTC' }
  try {
    return new Real(language, all)
  } catch {
    return new Real(undefined, all)
  }
}

describe('date formats', () => {
  it('writes what a new format would, in every language, also when used again', () => {
    const from = new Date('2026-12-12T00:00:00Z')
    const to = new Date('2027-01-03T00:00:00Z')
    for (let time = 0; time < 2; time++)
      for (const language of LANGUAGES)
        for (const options of OPTIONS) {
          const wanted = fresh(language, { ...options, calendar: 'gregory' })
          const name = `${language} ${JSON.stringify(options)}`
          expect(formatDay('2026-12-12', language, options), name).toBe(
            wanted.format(from),
          )
          expect(
            formatDays('2026-12-12', '2027-01-03', language, options),
            name,
          ).toBe(wanted.formatRange(from, to))
        }
  })

  it('makes each once, for days and for times', () => {
    const write = () => {
      for (const language of ['en-GB', 'pl', 'no such language']) {
        writeDay('2026-12-12', language)
        monthIsNumber(language)
        for (let hour = 0; hour < 24; hour++) writeHour(hour, language)
        writeTime('14:30', language)
      }
    }
    const made = countMade()
    write()
    // Three for each language, and one more try for the one it does not know.
    expect(made.mock.calls.length).toBe(12)
    write()
    expect(made.mock.calls.length).toBe(12)
  })

  it('keeps only so many', () => {
    const made = countMade()
    const first = dateFormat('en', { year: '2-digit' })
    expect(dateFormat('en', { year: '2-digit' })).toBe(first)
    for (let i = 0; i < KEPT; i++) dateFormat(`en-x-n${i}`, { year: '2-digit' })
    expect(made).toHaveBeenCalledTimes(KEPT + 1)
    // The first has gone; the last is still there.
    expect(dateFormat('en', { year: '2-digit' })).not.toBe(first)
    dateFormat(`en-x-n${KEPT - 1}`, { year: '2-digit' })
    expect(made).toHaveBeenCalledTimes(KEPT + 2)
  })
})
