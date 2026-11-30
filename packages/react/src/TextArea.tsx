'use client'

import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'
import { useFieldValue, type ValueChangeProps } from './useFieldValue'

export interface TextAreaProps
  extends
    FieldProps,
    ValueChangeProps,
    Omit<ComponentPropsWithRef<'textarea'>, keyof FieldProps> {}

/** A native `<textarea>` in the kit's field. Native props and `ref` go to the `<textarea>`. */
export function TextArea({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  rows = 4,
  onValueChange,
  ...textarea
}: TextAreaProps) {
  const changes = useFieldValue<HTMLTextAreaElement>({
    ref: textarea.ref,
    value: textarea.value,
    defaultValue: textarea.defaultValue,
    onChange: textarea.onChange,
    onValueChange,
  })
  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      control={textarea}
    >
      {(attributes) => (
        <textarea {...textarea} {...attributes} {...changes} rows={rows} />
      )}
    </Field>
  )
}
