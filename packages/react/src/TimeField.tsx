'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/popover.css'
import '@subfloor/core/styles/dialog.css'
import '@subfloor/core/styles/time.css'
import { createTimeField, type TimeFieldLabels } from '@subfloor/core'
import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'
import { useFieldValue, type ValueChangeProps } from './useFieldValue'
import { usePickerField } from './usePickerField'

export interface TimeFieldProps
  extends
    FieldProps,
    ValueChangeProps,
    Omit<
      ComponentPropsWithRef<'input'>,
      | keyof FieldProps
      | 'type'
      | 'value'
      | 'defaultValue'
      | 'min'
      | 'max'
      | 'step'
      | 'children'
    > {
  /** The time as text, such as `14:30`, when controlled; '' for none. Never a `Date`. */
  value?: string | undefined
  /** The time at first when uncontrolled. */
  defaultValue?: string | undefined
  /** The first time that can be chosen, such as `09:00`. After `max`, it goes over midnight. */
  min?: string | undefined
  /** The last time that can be chosen. */
  max?: string | undefined
  /** The step between the minutes in the list: 1 to 60, by default 5. Any minute can be typed. */
  minuteStep?: number | undefined
  /** The kit's own words, in another language than English. */
  labels?: Partial<TimeFieldLabels> | undefined
}

/**
 * A time, typed or chosen from the kit's lists (decision 0017). Renders a native
 * `<input type="time">` and hands it to `createTimeField`, which adds the rest. Native props and
 * `ref` go to the native field, which keeps the value; `className` also goes to the visible one.
 */
export function TimeField({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  minuteStep,
  labels,
  onValueChange,
  ...input
}: TimeFieldProps) {
  const changes = useFieldValue<HTMLInputElement>({
    ref: input.ref,
    value: input.value,
    defaultValue: input.defaultValue,
    onChange: input.onChange,
    onValueChange,
  })

  // After `useFieldValue`: effects run in the order of the hooks.
  const root = usePickerField(createTimeField)

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      control={input}
    >
      {(attributes) => (
        <div
          ref={root}
          className="sf-time"
          data-minute-step={minuteStep}
          data-labels={labels ? JSON.stringify(labels) : undefined}
        >
          <input
            {...input}
            {...attributes}
            {...changes}
            type="time"
            className={`${attributes.className} sf-time__native`}
          />
        </div>
      )}
    </Field>
  )
}
