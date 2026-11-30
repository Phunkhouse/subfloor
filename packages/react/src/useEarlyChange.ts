'use client'

import { useLayoutEffect, useRef } from 'react'

/**
 * A change made before React hydrated: the user's change, reported now, once (R-36, R-56), as with
 * a dialog or popover opened early. React itself does not report it, and a controlled input shows
 * it only until its next render.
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
}): void {
  const latest = useRef(options)
  const reported = useRef(false)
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
    report?.(early)
    // By then React has rendered the parent's answer. A parent that kept its value gets it back.
    queueMicrotask(() => {
      const { value: kept, write } = latest.current
      if (kept !== undefined && kept !== early) write(kept)
    })
  }, [])
}
