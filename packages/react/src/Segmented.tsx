'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/segmented.css'
import { enhanceSegmented } from '@subfloor/core'
import {
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'

export interface SegmentedOption<V extends string = string> {
  value: V
  label: ReactNode
  disabled?: boolean | undefined
}

export interface SegmentedProps<V extends string = string> extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue' | 'role' | 'aria-label'
> {
  /** The group's accessible name, such as "Group by". An `aria-labelledby` you pass wins. */
  label: string
  /** Two to five short choices; for more, use a Select. */
  options: readonly SegmentedOption<V>[]
  /** The chosen value when controlled. */
  value?: V | undefined
  /** The value chosen at first when uncontrolled. */
  defaultValue?: V | undefined
  /** Called with the new value. Arrow keys choose at once, as with all radio buttons. */
  onValueChange?: ((value: V) => void) | undefined
  /** The form field's name. Without it, the choice is not part of any form. */
  name?: string | undefined
  /** Disables every choice. */
  disabled?: boolean | undefined
}

/**
 * A choice that changes the page in place, or a form value: native radio buttons in a row
 * (decision 0008). For choices that change the address, use SegmentedLinks.
 */
export function Segmented<V extends string = string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  disabled,
  className,
  ...rest
}: SegmentedProps<V>) {
  const autoName = useId()
  const ref = useRef<HTMLDivElement>(null)
  // After every render: `value` may have changed from outside. Otherwise it does nothing.
  useLayoutEffect(() => {
    if (ref.current) enhanceSegmented(ref.current)
  })

  const latest = useRef({ value, onValueChange })
  const reportedEarly = useRef(false)
  useLayoutEffect(() => {
    latest.current = { value, onValueChange }
  })

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    // A choice made before React hydrated: the user's change, reported now (R-36), as with a dialog
    // or popover opened early. Once: Strict Mode runs this twice.
    const inputs = [...element.querySelectorAll('input')]
    const early = inputs.find((input) => input.checked)?.value as V | undefined
    const expected = latest.current.value ?? defaultValue
    if (early === undefined || early === expected || reportedEarly.current)
      return
    reportedEarly.current = true
    latest.current.onValueChange?.(early)
    // By then React has rendered the parent's answer. A parent that kept its value gets it back.
    queueMicrotask(() => {
      const kept = latest.current.value
      if (kept === undefined || kept === early) return
      for (const input of inputs) input.checked = input.value === kept
    })
    // Only what happened before the first effect is early.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      {...rest}
      ref={ref}
      role="radiogroup"
      aria-label={label}
      className={className ? `sf-segmented ${className}` : 'sf-segmented'}
      data-sf-segmented=""
    >
      {/* Not a Tab stop of its own: Firefox makes a row that scrolls one. */}
      <div className="sf-segmented__row" tabIndex={-1}>
        {options.map((option) => (
          <label key={option.value} className="sf-segmented__item">
            <input
              className="sf-segmented__input"
              type="radio"
              // Radio buttons need a name to be one group. One made up here must not be submitted:
              // an empty `form` keeps the button out of the form around it.
              name={name ?? autoName}
              form={name === undefined ? '' : undefined}
              value={option.value}
              disabled={disabled || option.disabled}
              {...(value === undefined
                ? { defaultChecked: option.value === defaultValue }
                : { checked: option.value === value })}
              onChange={() => onValueChange?.(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
