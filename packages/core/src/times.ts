/**
 * Times of day as text, `14:30`, as a native time field has them (R-70). Never a `Date` outside
 * this file: a time of day has no day and no time zone. Such texts also compare in order.
 */

const pad = (value: number) => String(value).padStart(2, '0')

export const toTime = (hour: number, minute: number) =>
  `${pad(hour)}:${pad(minute)}`

/** The hour and minute of `14:30`, also with seconds (`14:30:15`); null when it is no time. */
export function partsOf(
  time: string | null | undefined,
): { hour: number; minute: number } | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d(\.\d{1,3})?)?$/.exec(
    time ?? '',
  )
  return match && { hour: Number(match[1]), minute: Number(match[2]) }
}

/**
 * Whether a time is within the limits, as a native field checks it: a `min` after `max` goes over
 * midnight (22:00 to 06:00). A limit that is no time does not count.
 */
export function isAllowed(
  time: string,
  min?: string | null,
  max?: string | null,
): boolean {
  // `09:00` and `09:00:00` are the same time.
  const full = (text: string) => (text.length === 5 ? `${text}:00` : text)
  const at = full(time)
  const first = partsOf(min) && full(min!)
  const last = partsOf(max) && full(max!)
  if (first && last && first > last) return at >= first || at <= last
  return !(first && at < first) && !(last && at > last)
}

/** The step between the minutes to choose from: 1 to 60, otherwise 5. */
export function minuteStepOf(value: string | undefined): number {
  const step = Number(value)
  return Number.isInteger(step) && step >= 1 && step <= 60 ? step : 5
}

/** The minutes to choose from, and the one of the value, such as 37, wherever it belongs. */
export function minutesOf(step: number, own?: number): number[] {
  const minutes = new Set<number>()
  for (let minute = 0; minute < 60; minute += step) minutes.add(minute)
  if (own !== undefined) minutes.add(own)
  return [...minutes].sort((a, b) => a - b)
}

/** In 24 hours or with AM and PM, as the language has it; for one it does not know, the browser's. */
function formatter(language: string): Intl.DateTimeFormat {
  const options = {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
    // Digits that everyone can type.
    numberingSystem: 'latn',
  } as const
  try {
    return new Intl.DateTimeFormat(language, options)
  } catch {
    return new Intl.DateTimeFormat(undefined, options)
  }
}

const toDate = (hour: number, minute: number) =>
  new Date(Date.UTC(1970, 0, 1, hour, minute))

/** Without the marks and special spaces that some languages add: typed text has none. */
const plain = (text: string) => text.replace(/[‎‏؜]/g, '').replace(/\s+/g, ' ')

/** The time as a field shows it and `parseTime` reads it: `14:30`, or `2:30 PM`. */
export function writeTime(time: string, language: string): string {
  const parts = partsOf(time)
  if (!parts) return ''
  return plain(formatter(language).format(toDate(parts.hour, parts.minute)))
}

/** An hour in the list: `09`, or with AM and PM where the language has it (`9 AM`, `오전 9`). */
export function writeHour(hour: number, language: string): string {
  const parts = formatter(language).formatToParts(toDate(hour, 0))
  if (!parts.some(({ type }) => type === 'dayPeriod')) return pad(hour)
  return plain(
    parts
      .filter(({ type }) => type === 'hour' || type === 'dayPeriod')
      .map(({ value }) => value)
      .join(' '),
  )
}

/** What is left beside the numbers: `pm` of `2:30 p. m.`. */
const wordsOf = (text: string) => text.toLowerCase().replace(/[\d\s.:,]/g, '')

/**
 * Reads a typed time: as the language writes it, in 24 hours, or with AM or PM. Minutes may be left
 * out (`14`, `2 PM`), and so may the colon (`1430`). Where the language has AM and PM, `2:30` alone
 * could be either, so it is no time. Null when it is none.
 */
export function parseTime(text: string, language: string): string | null {
  const typed = plain(text)
    // Arabic and Persian digits.
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .trim()
  // One or two numbers: not `1.4.30`. What is beside them, as in `-5:00`, is checked below.
  const found = /^(\D*)(\d{1,4})(?:(\D+)(\d{2}))?(\D*)$/.exec(typed)
  if (!found) return null
  let [, , first = '', , second = '00'] = found
  if (first.length > 2) {
    if (found[4]) return null
    second = first.slice(-2)
    first = first.slice(0, -2)
  }
  const shown = Number(first)
  const minute = Number(second)
  if (minute > 59) return null
  const words = wordsOf(typed)

  // As the language writes it: the same number and words.
  const format = formatter(language)
  const twelve = format.resolvedOptions().hour12 === true
  if (words || !twelve) {
    const hours = []
    for (let hour = 0; hour < 24; hour++) {
      const written = plain(format.format(toDate(hour, minute)))
      if (
        Number(/\d+/.exec(written)?.[0]) === shown &&
        wordsOf(written) === words
      )
        hours.push(hour)
    }
    if (hours.length === 1) return toTime(hours[0]!, minute)
  }
  // AM and PM, in any language.
  const half = /^([ap])m?$/.exec(words)?.[1]
  if (half)
    return shown >= 1 && shown <= 12
      ? toTime((shown % 12) + (half === 'p' ? 12 : 0), minute)
      : null
  // 24 hours; `14h30` too.
  if ((words && words !== 'h') || shown > 23) return null
  return twelve && shown >= 1 && shown <= 12 ? null : toTime(shown, minute)
}
