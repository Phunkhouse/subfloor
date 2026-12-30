'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/number.css'
import {
  createNumberField,
  decimalsOf,
  formatNumber,
  inputModeOf,
  NUMBER_PATTERN,
  type NumberFieldController,
} from '@subfloor/core'
import {
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'
import { Field, type FieldProps } from './Field'
import { useEarlyChange } from './useEarlyChange'

export interface NumberFieldProps
  extends
    FieldProps,
    Omit<
      ComponentPropsWithRef<'input'>,
      | keyof FieldProps
      | 'type'
      | 'value'
      | 'defaultValue'
      | 'min'
      | 'max'
      | 'step'
      | 'inputMode'
      | 'pattern'
      | 'children'
    > {
  /** The number when controlled; `null` for an empty field. */
  value?: number | null | undefined
  /** The number at first when uncontrolled. */
  defaultValue?: number | null | undefined
  /**
   * Called with the new number, or `null` when the field is emptied: once per change of the number,
   * also for one typed before React hydrated. Text that cannot be read is not reported; the field
   * is then invalid (R-102, R-103).
   */
  onValueChange?: ((value: number | null) => void) | undefined
  /** The language the number is written in, such as `cs` (a decimal comma). */
  locale?: string | undefined
  /** At most this many decimals when the field is left. 2 by default, or as many as `step` has. */
  decimals?: number | undefined
  min?: number | undefined
  max?: number | undefined
  /** Turns on ↑ ↓ and Page Up and Page Down, and the buttons. */
  step?: number | undefined
  /** − and + (with `step`): inside the box, or `beside` it, one on each side. */
  buttons?: boolean | 'beside' | undefined
  /** The − button's name before the label. Default "Decrease". */
  decreaseLabel?: string | undefined
  /** The + button's name before the label. Default "Increase". */
  increaseLabel?: string | undefined
  /** For text that is not a number. Default "Enter a number." */
  invalidMessage?: string | undefined
  /** For a number out of range, with `{min}` and `{max}`. */
  rangeMessage?: string | undefined
  /** Text beside the control, such as a unit. It also describes the control. */
  suffix?: ReactNode
  /** A short control, for a few characters. */
  short?: boolean | undefined
}

/**
 * A number, typed or stepped (decision 0022). Renders a text input with a decimal keyboard and
 * hands it to `createNumberField`, which reads, writes and steps it. Native props and `ref` go to
 * the `<input>`; `onChange` gets each edit of its text.
 */
export function NumberField({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  suffix,
  short,
  value,
  defaultValue,
  onValueChange,
  locale,
  decimals,
  min,
  max,
  step,
  buttons = false,
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  invalidMessage,
  rangeMessage,
  ...input
}: NumberFieldProps) {
  const root = useRef<HTMLDivElement>(null)
  const controller = useRef<NumberFieldController | undefined>(undefined)
  const places = decimalsOf(decimals, step)
  const start = value !== undefined ? value : (defaultValue ?? null)
  // The number last reported, or given: a report only when it changes.
  const last = useRef<number | null>(start)
  const latest = useRef(onValueChange)
  useLayoutEffect(() => {
    latest.current = onValueChange
  })

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const field = createNumberField(element)
    controller.current = field
    if (!field) return
    const report = () => {
      const now = field.value()
      if (now !== null && Number.isNaN(now)) return
      if (now === last.current) return
      last.current = now
      latest.current?.(now)
    }
    field.input.addEventListener('input', report)
    // The number a form reset puts back is not a change, but the next one counts from it (R-204).
    const reset = (event: Event) => {
      if (event.target !== field.input.form) return
      setTimeout(() => {
        if (!event.defaultPrevented) last.current = field.value()
      })
    }
    document.addEventListener('reset', reset)
    return () => {
      document.removeEventListener('reset', reset)
      field.input.removeEventListener('input', report)
      field.destroy()
      controller.current = undefined
    }
  }, [])

  // A number typed before React hydrated (R-102): reported once; a parent that keeps its own number
  // gets it back. After the effect above, which makes the controller: effects run in hook order.
  useEarlyChange<number | null>({
    read: () => {
      const now = controller.current?.value()
      if (now === undefined || (now !== null && Number.isNaN(now))) return
      return now === start ? undefined : now
    },
    write: (kept) => {
      last.current = kept
      controller.current?.setValue(kept)
    },
    value,
    defaultValue: defaultValue ?? null,
    report: (early) => {
      last.current = early
      latest.current?.(early)
    },
  })

  // Controlled: a number set from outside replaces the text, unless the text already means it.
  useLayoutEffect(() => {
    if (value === undefined) return
    last.current = value
    controller.current?.setValue(value)
  }, [value])

  const text =
    start === null ? '' : formatNumber(start, { locale, decimals: places })

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      suffix={suffix}
      short={short}
      control={input}
    >
      {(attributes) => {
        const name = typeof label === 'string' ? `: ${label}` : ''
        return (
          <div
            ref={root}
            className="sf-number"
            data-sf-number=""
            data-buttons={step && buttons === 'beside' ? 'beside' : undefined}
          >
            {buttons && step ? (
              <button
                type="button"
                className="sf-number__button"
                data-step="down"
                tabIndex={-1}
                aria-label={`${decreaseLabel}${name}`}
              >
                <Sign />
              </button>
            ) : null}
            <input
              autoComplete="off"
              {...input}
              {...attributes}
              // The core's script may start before React hydrates, beside an Astro NumberField. It
              // takes the pattern off (R-217): React would warn of that.
              suppressHydrationWarning
              type="text"
              inputMode={inputModeOf(places, min)}
              pattern={NUMBER_PATTERN}
              defaultValue={text}
              data-locale={locale}
              data-decimals={decimals}
              data-min={min}
              data-max={max}
              data-step={step}
              data-invalid-message={invalidMessage}
              data-range-message={rangeMessage}
            />
            {buttons && step ? (
              <button
                type="button"
                className="sf-number__button"
                data-step="up"
                tabIndex={-1}
                aria-label={`${increaseLabel}${name}`}
              >
                <Sign plus />
              </button>
            ) : null}
          </div>
        )
      }}
    </Field>
  )
}

function Sign({ plus = false }: { plus?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={plus ? 'M5 12h14M12 5v14' : 'M5 12h14'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
