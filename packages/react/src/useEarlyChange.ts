'use client'

import { useLayoutEffect, useRef } from 'react'

/**
 * A change made before React hydrated: the user's change, reported now, once (R-36, R-56), as with
 * a dialog or popover opened early. React itself does not report it, and a controlled input shows
 * it only until its next render.
 *
 * A change made while React hydrates makes it finish inside that change's event, and then send the
 * event on. So the early report comes first, and the event could report the change again. The
 * returned function gives the value just reported, for telling such a repeat, only until that event
 * is over (a select sends two, `input` and `change`, in one task). After that it gives `undefined`:
 * the same value can be a new change.
 */
export function useEarlyChange<T>(options: {
  /** What the page shows, or `undefined` for nothing to report. */
  read: () => T | undefined
  /** Shows this instead. */
  write: (value: T) => void
  /** The value when controlled. */
  value: T | undefined
  /** The value at first when uncontrolled. */
  defaultValue: T | undefined
  report: ((value: T) => void) | undefined
}): () => T | undefined {
  const latest = useRef(options)
  const reported = useRef(false)
  const justReported = useRef<{ value: T } | null>(null)
  useLayoutEffect(() => {
    latest.current = options
  })

  useLayoutEffect(() => {
    const { read, value, defaultValue, report } = latest.current
    const early = read()
    // Once: Strict Mode runs this twice.
    if (
      early === undefined ||
      early === (value ?? defaultValue) ||
      reported.current
    )
      return
    reported.current = true
    justReported.current = { value: early }
    setTimeout(() => (justReported.current = null))
    report?.(early)
    // By then React has rendered the parent's answer. A parent that kept its value gets it back.
    queueMicrotask(() => {
      const { value: kept, write } = latest.current
      if (kept !== undefined && kept !== early) write(kept)
    })
  }, [])

  return () => justReported.current?.value
}
