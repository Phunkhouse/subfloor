'use client'

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { describe, ErrorText, Hint } from './Toggle'

export interface CheckboxGroupProps extends Omit<
  ComponentPropsWithRef<'fieldset'>,
  'role'
> {
  /** The group's title and name. */
  label: ReactNode
  hint?: ReactNode
  /**
   * What is wrong, such as "Choose at least one.": browsers cannot require that, so your project
   * checks it. It describes the group, and its checkboxes get the error look.
   */
  error?: ReactNode
  /** The checkboxes. */
  children: ReactNode
}

/** Checkboxes that belong together: a native `<fieldset>`. `disabled` disables all of them. */
export function CheckboxGroup({
  label,
  hint,
  error,
  id: ownId,
  className,
  children,
  ...fieldset
}: CheckboxGroupProps) {
  const autoId = useId()
  const id = ownId ?? `sf${autoId.replaceAll(':', '')}`
  const { hintId, errorId, describedBy } = describe(
    id,
    hint,
    error,
    fieldset['aria-describedby'],
  )
  return (
    <fieldset
      {...fieldset}
      id={id}
      className={className ? `sf-choice-group ${className}` : 'sf-choice-group'}
      aria-describedby={describedBy}
      data-invalid={error ? '' : undefined}
    >
      <legend className="sf-choice-group__label">{label}</legend>
      <Hint id={hintId}>{hint}</Hint>
      {children}
      <ErrorText id={errorId}>{error}</ErrorText>
    </fieldset>
  )
}
