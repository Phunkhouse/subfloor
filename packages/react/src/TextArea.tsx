'use client'

import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'

export interface TextAreaProps
  extends
    FieldProps,
    Omit<ComponentPropsWithRef<'textarea'>, keyof FieldProps> {}

/** A native `<textarea>` in the kit's field. Native props and `ref` go to the `<textarea>`. */
export function TextArea({
  label,
  hint,
  error,
  fieldClassName,
  rows = 4,
  ...textarea
}: TextAreaProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      control={textarea}
    >
      {(attributes) => <textarea {...textarea} {...attributes} rows={rows} />}
    </Field>
  )
}
