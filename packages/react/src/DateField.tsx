'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/popover.css'
import '@subfloor/core/styles/dialog.css'
import '@subfloor/core/styles/date.css'
import {
  createDateField,
  type DateFieldController,
  type DateFieldLabels,
} from '@subfloor/core'
import { useLayoutEffect, useRef, type ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'
import { useFieldValue, type ValueChangeProps } from './useFieldValue'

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
  const root = useRef<HTMLDivElement>(null)
  const controller = useRef<DateFieldController | undefined>(undefined)
  const mounted = useRef(false)
  const changes = useFieldValue<HTMLInputElement>({
    ref: input.ref,
    value: input.value,
    defaultValue: input.defaultValue,
    onChange: input.onChange,
    onValueChange,
  })

  useLayoutEffect(() => {
    if (!root.current) return
    mounted.current = true
    const created = createDateField(root.current)
    controller.current = created
    // A parent may give its value back instead of an early one, in the hook's microtask above.
    queueMicrotask(() => created?.sync())
    return () => {
      mounted.current = false
      // Strict Mode cleans up and sets up again at once: destroy only if it stays unmounted.
      queueMicrotask(() => {
        if (!mounted.current) created?.destroy()
      })
    }
  }, [])
  // After every render: React sets a value without an event. React 19.3 also sets the field's
  // `name` and `type` again each time, which the core notices, but that is not to rely on.
  useLayoutEffect(() => controller.current?.sync())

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
