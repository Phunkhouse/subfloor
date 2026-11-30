'use client'

import { initClearButtons } from '@subfloor/core'
import {
  useLayoutEffect,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'
import { Field, type FieldProps } from './Field'
import { useFieldValue, type ValueChangeProps } from './useFieldValue'

export interface TextFieldProps
  extends
    FieldProps,
    ValueChangeProps,
    Omit<ComponentPropsWithRef<'input'>, keyof FieldProps | 'type'> {
  /**
   * `search` has a clear button. `date` and `time` are the browser's own: it decides their format,
   * icon and picker, and in WebKit an empty date shows today's in grey. Leave them enough room.
   */
  type?:
    | 'text'
    | 'email'
    | 'password'
    | 'tel'
    | 'url'
    | 'search'
    | 'date'
    | 'time'
    | undefined
  /** Text beside the control, such as a unit. It also describes the control. */
  suffix?: ReactNode
  /** A short control, `--sf-field-short-width` (6rem) wide, for a few characters. */
  short?: boolean | undefined
  /** Accessible name of a search field's clear button. */
  clearLabel?: string | undefined
}

/** A native `<input>` in the kit's field. Native props and `ref` go to the `<input>`. */
export function TextField({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  type = 'text',
  suffix,
  short,
  clearLabel = 'Clear',
  onValueChange,
  ...input
}: TextFieldProps) {
  const search = type === 'search'
  useLayoutEffect(() => {
    if (search) initClearButtons()
  }, [search])
  const changes = useFieldValue<HTMLInputElement>({
    ref: input.ref,
    value: input.value,
    defaultValue: input.defaultValue,
    onChange: input.onChange,
    onValueChange,
  })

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
        const control = (
          <input
            {...input}
            {...attributes}
            {...changes}
            type={type}
            // CSS knows that a field is empty only by its placeholder.
            placeholder={search ? input.placeholder || ' ' : input.placeholder}
          />
        )
        if (!search) return control
        return (
          <div className="sf-field__search">
            {control}
            <button
              type="button"
              className="sf-field__clear"
              aria-label={clearLabel}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M6 6l12 12M18 6 6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            </button>
          </div>
        )
      }}
    </Field>
  )
}
