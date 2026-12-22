/**
 * `Intl.DateTimeFormat`, kept and used again (R-206). Making one is slow, and a calendar needs the
 * same few for every day it draws. In UTC, as the days and times here have no time zone.
 */

/** Far more than one page needs: a calendar takes about six for each language. */
export const KEPT = 50

const formats = new Map<string, Intl.DateTimeFormat>()

/** The format; for a language that the browser does not know, in the browser's own. */
export function dateFormat(
  language: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${language} ${JSON.stringify(options)}`
  const kept = formats.get(key)
  if (kept) return kept
  const all = { ...options, timeZone: 'UTC' }
  let format
  try {
    format = new Intl.DateTimeFormat(language, all)
  } catch {
    format = new Intl.DateTimeFormat(undefined, all)
  }
  // The oldest goes, so that a page with ever new languages or formats does not keep them all.
  if (formats.size >= KEPT) formats.delete(formats.keys().next().value!)
  formats.set(key, format)
  return format
}
