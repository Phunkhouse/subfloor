/**
 * The number field's rules, without the page (R-102, R-104, decision 0022): reading what was typed,
 * writing a number in a locale, and stepping. Also for a server, which reads the submitted text
 * with `parseNumber`.
 */

/**
 * The field's `pattern`: what `parseNumber` reads, with at least one digit, so without the script
 * text that is not a number (also a lone `-` or `,`) is invalid too (R-103). For the `v` flag that
 * browsers use for `pattern`.
 */
export const NUMBER_PATTERN =
  '(?=.*\\d)\\s*[+\\-−]?[\\d\\s]*(?:[.,][\\d\\s]*)?%?\\s*'

/** What `parseNumber` reads: a sign, digits with spaces, one decimal mark, a trailing `%`. */
const NUMBER = /^([+\-−]?)(\d*)(?:[.,](\d*))?%?$/

/**
 * The number in what a user typed: `,` or `.` as the decimal mark, spaces (also non-breaking) as
 * thousands separators, `-` or `−` as a minus, a leading `+` and a trailing `%`. `null` for an
 * empty text, `NaN` for text it cannot read, such as `1e5`, `1,000.5` or `8 kg`.
 */
export function parseNumber(text: string): number | null {
  const clean = text.replace(/\s/g, '')
  if (clean === '') return null
  const match = NUMBER.exec(clean)
  const whole = match?.[2] ?? ''
  const fraction = match?.[3] ?? ''
  if (!match || (whole === '' && fraction === '')) return NaN
  const value = Number(`${whole || '0'}.${fraction || '0'}`)
  if (!Number.isFinite(value)) return NaN
  return match[1] === '-' || match[1] === '−' ? 0 - value : value
}

export interface NumberFormat {
  /** A BCP 47 language tag, such as `cs`. */
  locale?: string | undefined
  /** At most this many decimals; fewer where they are zeros. */
  decimals: number
}

const formats = new Map<string, Intl.NumberFormat>()

/** Groups thousands only where the locale groups them with a space: `parseNumber` reads those. */
function formatterFor(locale: string | undefined, decimals: number) {
  const key = `${locale ?? ''}|${decimals}`
  let format = formats.get(key)
  if (!format) {
    const group = new Intl.NumberFormat(locale, { numberingSystem: 'latn' })
      .formatToParts(1234567)
      .find((part) => part.type === 'group')?.value
    format = new Intl.NumberFormat(locale, {
      // Latin digits whatever the locale (ar-EG would write ١٢٫٥): `parseNumber` reads only those.
      numberingSystem: 'latn',
      maximumFractionDigits: decimals,
      ...(group !== undefined && /^\s$/.test(group)
        ? {}
        : { useGrouping: false }),
    })
    formats.set(key, format)
  }
  return format
}

/** The number as the field shows it: rounded, in the locale, with a real minus sign (−). */
export function formatNumber(value: number, options: NumberFormat): string {
  const rounded = roundTo(value, options.decimals)
  const text = formatterFor(options.locale, options.decimals).format(
    Math.abs(rounded),
  )
  return rounded < 0 ? `−${text}` : text
}

/**
 * Rounds to `decimals`, half away from zero, without a negative zero. By the number as written, so
 * 1.005 is 1.01, as for an amount (`toFixed` gives 1.00: the binary value is a little below).
 */
export function roundTo(value: number, decimals: number): number {
  const places = Math.min(Math.max(decimals, 0), 100)
  const size = Math.abs(value)
  // Shifts the decimal point in the text, not by multiplying, which brings the error back.
  const shifted = String(size).includes('e')
    ? Number(size.toFixed(places))
    : Number(`${Math.round(Number(`${size}e${places}`))}e-${places}`)
  const rounded = value < 0 ? 0 - shifted : shifted
  return rounded === 0 ? 0 : rounded
}

const decimalsIn = (value: number) =>
  (String(value).split(/[.]/)[1] ?? '').replace(/e.*$/, '').length

/** `decimals` as given, or 2, or as many as `step` has where it has more. */
export function decimalsOf(
  decimals: number | undefined,
  step: number | undefined,
): number {
  if (decimals !== undefined) return decimals
  return Math.max(2, step === undefined ? 0 : decimalsIn(step))
}

/** The phone keyboard: digits only for whole numbers that cannot be negative. */
export function inputModeOf(
  decimals: number,
  min: number | undefined,
): 'numeric' | 'decimal' {
  return decimals === 0 && min !== undefined && min >= 0 ? 'numeric' : 'decimal'
}

export interface NumberRange {
  step: number
  min?: number | undefined
  max?: number | undefined
}

/**
 * `by` steps up (or down, below zero) to the next value on the step grid, which starts at `min` or
 * 0, and never past `min` or `max` (R-104). A number already out of range goes to the nearer end,
 * whichever way the step goes, as a native spinbutton does: ↑ on 150 with `max` 100 gives 100. An empty field (`null`) counts as 0; where 0 is out of
 * range, it goes to the nearest end. `NaN` (text that cannot be read) stays `NaN`.
 */
export function stepNumber(
  value: number | null,
  by: number,
  { step, min, max }: NumberRange,
): number {
  if (value !== null && Number.isNaN(value)) return NaN
  const clamp = (n: number) =>
    Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n))
  if (value === null && clamp(0) !== 0) return clamp(0)
  const start = value ?? 0
  const base = min ?? 0
  const places = Math.max(decimalsIn(step), decimalsIn(base))
  // Steps from the base, with a little room for floating point (0.1 + 0.2).
  const at = (start - base) / step
  const near = Math.round(at)
  const onGrid = Math.abs(at - near) < 1e-9
  const index =
    by > 0
      ? (onGrid ? near : Math.floor(at)) + by
      : (onGrid ? near : Math.ceil(at)) + by
  return clamp(roundTo(base + index * step, places + 2))
}
