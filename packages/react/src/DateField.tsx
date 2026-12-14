'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/popover.css'
import '@subfloor/core/styles/dialog.css'
import '@subfloor/core/styles/calendar.css'
import '@subfloor/core/styles/date.css'
import { createDateField, type DateFieldLabels } from '@subfloor/core'
import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'
import { useFieldValue, type ValueChangeProps } from './useFieldValue'
import { usePickerField } from './usePickerField'

export interface DateFieldProps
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
  /** The day as text, such as `2026-11-30`, when controlled; '' for none. Never a `Date`. */
  value?: string | undefined
  /** The day at first when uncontrolled. */
  defaultValue?: string | undefined
  /** The first day that can be chosen, such as `2026-11-01`. */
  min?: string | undefined
  /** The last day that can be chosen. */
  max?: string | undefined
  /** The first day of the week: 1 for Monday to 7 for Sunday. By default the page's language. */
  weekStart?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | undefined
  /** The kit's own words, in another language than English. */
  labels?: Partial<DateFieldLabels> | undefined
}

/**
 * A day, typed or chosen in the kit's calendar (decision 0015). Renders a native
 * `<input type="date">` and hands it to `createDateField`, which adds the rest. Native props and
 * `ref` go to the native field, which keeps the value; `className` also goes to the visible one.
 */
export function DateField({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  weekStart,
  labels,
  onValueChange,
  ...input
}: DateFieldProps) {
  const changes = useFieldValue<HTMLInputElement>({
    ref: input.ref,
    value: input.value,
    defaultValue: input.defaultValue,
    onChange: input.onChange,
    onValueChange,
  })

  // After `useFieldValue`: effects run in the order of the hooks.
  const root = usePickerField(createDateField)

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
          className="sf-date"
          data-week-start={weekStart}
          data-labels={labels ? JSON.stringify(labels) : undefined}
        >
          <input
            {...input}
            {...attributes}
            {...changes}
            type="date"
            className={`${attributes.className} sf-date__native`}
          />
        </div>
      )}
    </Field>
  )
}
