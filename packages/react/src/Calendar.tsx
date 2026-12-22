'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/field.css'
import '@subfloor/core/styles/calendar.css'
import {
  CALENDAR_LABELS,
  createCalendar,
  type CalendarDay,
  type CalendarLabels,
  type DayRange,
} from '@subfloor/core'
import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from 'react'
import { useEarlyChange } from './useEarlyChange'
import { usePickerField } from './usePickerField'

interface CalendarBaseProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange' | 'children'
> {
  /** The first day that can be chosen, such as `2026-11-01`. */
  min?: string | undefined
  /** The last day that can be chosen. */
  max?: string | undefined
  /** The first day of the week: 1 for Monday to 7 for Sunday. By default the page's language. */
  weekStart?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | undefined
  /**
   * Show this many weeks instead of a month, such as the next three for a delivery day (R-182):
   * from the week of `min` or of today, whichever is later; the buttons move by as many weeks.
   */
  weeks?: number | undefined
  /**
   * Only these weekdays, 1 for Monday to 7 for Sunday, such as `[1, 2, 3, 4, 5, 6]` (R-183). The
   * others have no column and cannot be chosen; left and right skip them.
   */
  weekdays?: readonly (1 | 2 | 3 | 4 | 5 | 6 | 7)[] | undefined
  /**
   * Show this many months at once, 2 or 3, side by side where there is room and under each other
   * where not (R-185): one range and one `maxSpan` across them, and the buttons move them all by a
   * month. Not with `weeks`. For one month on a phone, pass it by the screen's width.
   */
  months?: 1 | 2 | 3 | undefined
  /**
   * Leave out the line under the days that says what is chosen (R-184). Only when the page says
   * it itself, beside its own buttons, in a live region (`aria-live="polite"`).
   */
  status?: boolean | undefined
  /**
   * Leave out the Clear button (R-184). Only when the page offers its own way to clear, or the
   * Calendar is `required`.
   */
  clear?: boolean | undefined
  /**
   * Leave out the Today button (SUB-101), when today is never a day to choose, as for a delivery
   * day. Otherwise it shows, and is unusable on a day that cannot be chosen.
   */
  today?: boolean | undefined
  /** The kit's own words, in another language than English. */
  labels?: Partial<CalendarLabels> | undefined
  /**
   * Single days by date (`YYYY-MM-DD`), as a delivery-day picker needs them (R-179): `closed` ones
   * stay in view and are read out but cannot be chosen; `note` (under the number) and `over`
   * (above it) are short words that are part of the day's name. A chosen day that is closed is
   * marked "gone" and the form will not send it (R-180); the server checks the day all the same.
   */
  days?: Record<string, CalendarDay> | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
  /** The id of a form elsewhere on the page that sends the days. */
  form?: string | undefined
}

/** One day. */
export interface CalendarDayProps extends CalendarBaseProps {
  mode?: 'single' | undefined
  /** The day as text, such as `2026-11-30`, when controlled; '' for none. Never a `Date`. */
  value?: string | undefined
  /** The day at first when uncontrolled. */
  defaultValue?: string | undefined
  /** Called with each chosen day, also one chosen before React hydrated. */
  onValueChange?: ((day: string) => void) | undefined
  /** The name a form sends the day by. */
  name?: string | undefined
  startName?: never
  endName?: never
  maxSpan?: never
}

/** A range of days: its first and last. */
export interface CalendarRangeProps extends CalendarBaseProps {
  mode: 'range'
  /** The days as text, `{ start: '2026-12-12', end: '2026-12-18' }`, when controlled. */
  value?: DayRange | undefined
  /** The days at first when uncontrolled. */
  defaultValue?: DayRange | undefined
  /** Called once for each change of the range, also one made before React hydrated. */
  onValueChange?: ((range: DayRange) => void) | undefined
  /** The name a form sends the first day by. */
  startName?: string | undefined
  /** The name a form sends the last day by. */
  endName?: string | undefined
  /** The most days a range may have, both ends counted. */
  maxSpan?: number | undefined
  name?: never
}

export type CalendarProps = CalendarDayProps | CalendarRangeProps

type Values = string | DayRange | undefined

/**
 * A month of days on the page, for one day or a range (R-173 to R-176, decision 0023). Renders
 * one native `<input type="date">`, or two for a range, and hands them to `createCalendar`, which
 * shows the days instead. Without the script, the native fields stay, with `labels.day` or
 * `labels.firstDay` and `labels.lastDay` as their labels. Other props and `ref` go to the root.
 *
 * Another `mode` starts it anew (R-211): with `value`, or `defaultValue` when uncontrolled.
 */
export function Calendar(props: CalendarProps) {
  // The core and the listeners below hold on to one day's field or a range's two.
  return <OneMode key={props.mode ?? 'single'} {...props} />
}

function OneMode(props: CalendarProps) {
  const {
    mode,
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    weekStart,
    weeks,
    weekdays,
    months,
    status,
    clear,
    today,
    labels,
    days,
    required,
    disabled,
    form,
    className,
    ref,
    name,
    startName,
    endName,
    maxSpan,
    ...rest
  } = props as CalendarBaseProps & {
    mode?: 'single' | 'range'
    value?: Values
    defaultValue?: Values
    onValueChange?: (value: string & DayRange) => void
    name?: string
    startName?: string
    endName?: string
    maxSpan?: number
  }
  const range = mode === 'range'
  const words = { ...CALENDAR_LABELS, ...labels }
  const id = useId()

  // The values as one text, "start/end" for a range, so that they compare.
  const key = (values: Values) =>
    typeof values === 'object'
      ? `${values.start}/${values.end}`
      : range
        ? '/'
        : (values ?? '')
  const parts = (text: string) => (range ? text.split('/') : [text])
  const fromKey = (text: string) => {
    const [start = '', end = ''] = parts(text)
    return (range ? { start, end } : start) as string & DayRange
  }
  const fields = useRef<HTMLDivElement>(null)
  const natives = () => [
    ...(fields.current?.querySelectorAll<HTMLInputElement>('input') ?? []),
  ]
  const shown = () => {
    const [start, end] = natives().map((native) => native.value)
    return range ? `${start ?? ''}/${end ?? ''}` : (start ?? '')
  }
  const write = (text: string) => {
    const wanted = parts(text)
    natives().forEach((native, i) => {
      if (native.value !== wanted[i]) native.value = wanted[i] ?? ''
    })
  }
  const controlled = value === undefined ? undefined : key(value)
  // What the fields start with; after that, the core and the controlled value keep them.
  const [initial] = useState(() => parts(key(value ?? defaultValue)))

  const report = useRef(onValueChange)
  const kept = useRef(controlled)
  useLayoutEffect(() => {
    report.current = onValueChange
    kept.current = controlled
  })
  const justReported = useEarlyChange<string>({
    read: () => {
      const now = shown()
      return now === key(value ?? defaultValue) ? undefined : now
    },
    write,
    value: controlled,
    defaultValue: key(defaultValue),
    report: (text) => report.current?.(fromKey(text)),
  })

  // A controlled value: shown before the core syncs (`usePickerField` runs after this).
  useLayoutEffect(() => {
    if (controlled !== undefined) write(controlled)
  })
  const root = usePickerField(createCalendar)
  useImperativeHandle(ref, () => root.current as HTMLDivElement, [root])

  // The core sets every field before it tells of each, so the first event has the whole change.
  useEffect(() => {
    const element = fields.current
    if (!element) return
    let last: string | null = null
    const onChange = () => {
      const now = shown()
      if (now === last || now === justReported()) return
      last = now
      report.current?.(fromKey(now))
      // By then React has rendered the parent's answer. A parent that kept its value gets it back:
      // the fields are not React's, so React gives nothing back by itself.
      setTimeout(() => {
        last = null
        const wanted = kept.current
        if (wanted === undefined || wanted === shown() || !root.current) return
        write(wanted)
        createCalendar(root.current)?.sync()
      })
    }
    element.addEventListener('change', onChange)
    return () => element.removeEventListener('change', onChange)
    // `shown` and `fromKey` read the fields and `range`, which stay as they are for one mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const field = (part: number, label: string, fieldName?: string) => (
    <div className="sf-field">
      <label className="sf-field__label" htmlFor={`${id}-${part}`}>
        {label}
      </label>
      <input
        className="sf-field__control"
        type="date"
        id={`${id}-${part}`}
        name={fieldName}
        defaultValue={initial[part]}
        min={min}
        max={max}
        required={required}
        disabled={disabled}
        form={form}
      />
    </div>
  )

  return (
    <div
      {...rest}
      ref={root}
      className={
        className ? `sf-calendar-field ${className}` : 'sf-calendar-field'
      }
      data-mode={range ? 'range' : undefined}
      data-max-span={range ? maxSpan : undefined}
      data-week-start={weekStart}
      data-weeks={weeks}
      data-weekdays={weekdays?.join(',')}
      data-months={months}
      data-status={status === false ? 'off' : undefined}
      data-clear={clear === false ? 'off' : undefined}
      data-today={today === false ? 'off' : undefined}
      data-labels={labels ? JSON.stringify(labels) : undefined}
      data-days={days ? JSON.stringify(days) : undefined}
    >
      <div className="sf-calendar-field__fields" ref={fields}>
        {range ? (
          <>
            {field(0, words.firstDay, startName)}
            {field(1, words.lastDay, endName)}
          </>
        ) : (
          field(0, words.day, name)
        )}
      </div>
    </div>
  )
}
