/**
 * Calendar days as text, `2026-11-30`, as a native date field has them. Never a `Date` outside this
 * file: a day has no time zone, and a `Date` could show the day before or after it (R-64). Inside,
 * every `Date` is a UTC midnight. Such texts also compare in order.
 */

export type Order = ('day' | 'month' | 'year')[]

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

/** The day as text, or null when there is no such day (31 February). */
function toDay(year: number, month: number, day: number): string | null {
  const date = new Date(0)
  // Not `Date.UTC`, which takes the years 0 to 99 for 1900 to 1999.
  date.setUTCFullYear(year, month - 1, day)
  if (
    year < 1 ||
    year > 9999 ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    return null
  return fromDate(date)
}

function fromDate(date: Date): string {
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

function toDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`)
}

/** Whether this is an existing day written as `2026-11-30`. */
export function isDay(text: string | null | undefined): text is string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text ?? '')
  return (
    !!match &&
    toDay(Number(match[1]), Number(match[2]), Number(match[3])) === text
  )
}

/** Today where the visitor is. */
export function today(now = new Date()): string {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** The last and the first day there can be: others have no text. */
const FIRST = '0001-01-01'
const LAST = '9999-12-31'

export function addDays(day: string, days: number): string {
  const date = toDate(day)
  date.setUTCDate(date.getUTCDate() + days)
  if (date.getUTCFullYear() < 1) return FIRST
  return date.getUTCFullYear() > 9999 ? LAST : fromDate(date)
}

/** The same day some months on; the last one of a shorter month (31 January to 28 February). */
export function addMonths(day: string, months: number): string {
  const date = toDate(day)
  const wanted = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months)
  if (date.getUTCFullYear() < 1) return FIRST
  if (date.getUTCFullYear() > 9999) return LAST
  const first = fromDate(date)
  return first.slice(0, 8) + pad(Math.min(wanted, daysInMonth(first)))
}

export function daysInMonth(day: string): number {
  const date = toDate(day)
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + 1)
  date.setUTCDate(0)
  return date.getUTCDate()
}

/** 1 for Monday to 7 for Sunday, as `Intl` counts them. */
export function weekday(day: string): number {
  return toDate(day).getUTCDay() || 7
}

/** How many days this one is after the start of its week. */
export function daysIntoWeek(day: string, weekStart: number): number {
  return (weekday(day) - weekStart + 7) % 7
}

/** The nearest day within the limits; a limit that is not a day does not count. */
export function clampDay(
  day: string,
  min?: string | null,
  max?: string | null,
): string {
  if (isDay(max) && day > max) return max
  if (isDay(min) && day < min) return min
  return day
}

/** The language's first day of the week; Monday where the browser cannot tell. */
export function weekStartOf(language: string): number {
  try {
    const locale = new Intl.Locale(language) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number }
      weekInfo?: { firstDay: number }
    }
    return (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 1
  } catch {
    return 1
  }
}

/** `Intl.DateTimeFormat` for days: for a language it does not know, in the browser's own. */
function formatter(
  language: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const all = { ...options, timeZone: 'UTC', calendar: 'gregory' }
  try {
    return new Intl.DateTimeFormat(language, all)
  } catch {
    return new Intl.DateTimeFormat(undefined, all)
  }
}

export function formatDay(
  day: string,
  language: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return formatter(language, options).format(toDate(day))
}

/** Two days as one stretch, such as "12–18 December 2026"; one day when they are the same. */
export function formatDays(
  start: string,
  end: string,
  language: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const format = formatter(language, options)
  return start === end
    ? format.format(toDate(start))
    : format.formatRange(toDate(start), toDate(end))
}

const monthNumbers = new Map<string, boolean>()

/** Whether the language writes a day's short month as a number, as Czech does (`14.12.2026`). */
export function monthIsNumber(language: string): boolean {
  let numeric = monthNumbers.get(language)
  if (numeric === undefined) {
    const month = formatter(language, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
      .formatToParts(new Date(2026, 11, 14))
      .find((part) => part.type === 'month')?.value
    numeric = month !== undefined && /^\p{Nd}+\.?$/u.test(month)
    monthNumbers.set(language, numeric)
  }
  return numeric
}

const numeric = {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  // Digits that everyone can type.
  numberingSystem: 'latn',
} as const

/** The day as a field shows it and `parseDay` reads it: `30. 11. 2026` in Czech. */
export function writeDay(day: string, language: string): string {
  // Without the marks that some right-to-left languages add: typed text has none.
  return formatDay(day, language, numeric).replace(/[‎‏؜]/g, '')
}

/** The order that the language writes a day in. */
export function orderOf(language: string): Order {
  return formatter(language, numeric)
    .formatToParts(new Date(0))
    .map((part) => part.type)
    .filter(
      (type): type is Order[number] =>
        type === 'day' || type === 'month' || type === 'year',
    )
}

/**
 * Reads a typed day: three numbers in the language's order, or the year first, with whatever is
 * usual between them. The year needs four digits: `26` could be 1926 or 2026. Null when it is not
 * a day.
 */
export function parseDay(text: string, language: string): string | null {
  const plain = text
    // Arabic and Persian digits.
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/[‎‏؜]/g, '')
    .trim()
  if (!/^[\d\s.,/\-‐-―年月日년월일]+$/.test(plain)) return null
  const numbers = plain.match(/\d+/g) ?? []
  if (numbers.length !== 3) return null
  const order: Order =
    numbers[0]!.length === 4 ? ['year', 'month', 'day'] : orderOf(language)
  const read = (name: Order[number]) => numbers[order.indexOf(name)] ?? ''
  if (
    read('year').length !== 4 ||
    read('month').length > 2 ||
    read('day').length > 2
  )
    return null
  return toDay(Number(read('year')), Number(read('month')), Number(read('day')))
}
