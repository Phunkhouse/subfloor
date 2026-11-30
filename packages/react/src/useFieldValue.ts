'use client'

import {
  useImperativeHandle,
  useRef,
  type ChangeEvent,
  type Ref,
  type RefObject,
} from 'react'
import { useEarlyChange } from './useEarlyChange'

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
type Value = string | number | readonly string[] | undefined

export interface ValueChangeProps {
  /**
   * Called with the new value, also once for one entered before React hydrated, which `onChange`
   * misses. Use it for a controlled field: otherwise such a value is lost at the next render.
   */
  onValueChange?: ((value: string) => void) | undefined
}

const text = (value: Value) => (value === undefined ? undefined : String(value))

/**
 * What the control may show at first for this value, before the user changes it. Not always the
 * value itself: a date field drops an invalid date, and a text field its line breaks. A copy of the
 * control tells. A select whose value is not among its options shows the first one; React skips
 * only disabled options for that, the browser also those of a disabled group, so either may show.
 */
function shownAtFirst(control: Control, wanted: string | undefined): string[] {
  if (!(control instanceof HTMLSelectElement)) {
    const copy = control.cloneNode() as HTMLInputElement | HTMLTextAreaElement
    copy.value = wanted ?? ''
    return [copy.value]
  }
  const options = [...control.options]
  if (options.some((option) => option.value === wanted)) return [wanted!]
  const first = options.find((option) => !option.disabled)
  const inBrowser = options.find(
    (option) =>
      !option.disabled && !option.closest<HTMLElement>('optgroup:disabled'),
  )
  return [first?.value ?? '', inBrowser?.value ?? '']
}

/**
 * `onValueChange` and a value entered before React hydrated (R-59), for the fields. Returns what
 * the control needs; the caller's `ref` gets the control too.
 */
export function useFieldValue<E extends Control>({
  ref,
  value,
  defaultValue,
  onChange,
  onValueChange,
}: ValueChangeProps & {
  ref: Ref<E> | undefined
  value: Value
  defaultValue: Value
  onChange: ((event: ChangeEvent<E>) => void) | undefined
}): { ref: RefObject<E | null>; onChange: (event: ChangeEvent<E>) => void } {
  const element = useRef<E>(null)
  useImperativeHandle(ref, () => element.current as E, [])

  const justReported = useEarlyChange<string>({
    read: () => {
      const control = element.current
      if (!control) return undefined
      const first = shownAtFirst(control, text(value ?? defaultValue))
      return first.includes(control.value) ? undefined : control.value
    },
    write: (kept) => {
      const control = element.current
      if (control) control.value = shownAtFirst(control, kept)[0] ?? ''
    },
    value: text(value),
    defaultValue: text(defaultValue),
    report: onValueChange,
  })

  return {
    ref: element,
    onChange: (event) => {
      onChange?.(event)
      const next = event.target.value
      // Its own event after an early report: the same value, or what the parent kept instead.
      const reported = justReported()
      const kept =
        reported !== undefined && value !== undefined
          ? shownAtFirst(event.target, text(value))
          : []
      if (next !== reported && !kept.includes(next)) onValueChange?.(next)
    },
  }
}
