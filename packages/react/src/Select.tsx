'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/caret.css'
import '@subfloor/core/styles/select.css'
import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'
import { useFieldValue, type ValueChangeProps } from './useFieldValue'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean | undefined
}

/** `multiple` and `size` draw a list box, not a closed box with a caret. */
export interface SelectProps
  extends
    FieldProps,
    ValueChangeProps,
    Omit<
      ComponentPropsWithRef<'select'>,
      keyof FieldProps | 'multiple' | 'size'
    > {
  /** The options; or pass `<option>` and `<optgroup>` as children (after these, if both). */
  options?: readonly SelectOption[] | undefined
}

/**
 * A native `<select>` in the kit's look (decision 0007). Native props and `ref` go to the
 * `<select>`, so forms, form libraries and autofill work as usual.
 */
export function Select({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  options = [],
  children,
  onValueChange,
  ...select
}: SelectProps) {
  const changes = useFieldValue<HTMLSelectElement>({
    ref: select.ref,
    value: select.value,
    defaultValue: select.defaultValue,
    onChange: select.onChange,
    onValueChange,
  })
  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      control={select}
    >
      {(attributes) => (
        <div className="sf-select">
          <select
            {...select}
            {...attributes}
            {...changes}
            className={`sf-select__control ${attributes.className}`}
          >
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
            {children}
          </select>
          <span className="sf-caret" aria-hidden="true" />
        </div>
      )}
    </Field>
  )
}
