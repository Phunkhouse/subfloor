'use client'

import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'

export interface TextFieldProps
  extends
    FieldProps,
    Omit<ComponentPropsWithRef<'input'>, keyof FieldProps | 'type'> {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | undefined
}

/** A native text `<input>` in the kit's field. Native props and `ref` go to the `<input>`. */
export function TextField({
  label,
  hint,
  error,
  fieldClassName,
  type = 'text',
  ...input
}: TextFieldProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      control={input}
    >
      {(attributes) => <input {...input} {...attributes} type={type} />}
    </Field>
  )
}
