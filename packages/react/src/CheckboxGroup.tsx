'use client'

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { ChoiceOptions } from './ChoiceOptions'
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
  /** Rows (`list`, the default), or chips: pills in rows that wrap, such as a filter of several. */
  look?: 'list' | 'chips' | undefined
  /** Chips only: one row that scrolls sideways when it does not fit, as a ScrollRow. */
  scroll?: boolean | undefined
}

/**
 * Checkboxes that belong together: a native `<fieldset>`. `disabled` disables all of them.
 * `look="chips"` draws them as chips (R-143 to R-145), with an optional `count` on each Checkbox.
 */
export function CheckboxGroup({
  label,
  hint,
  error,
  id: ownId,
  className,
  children,
  look = 'list',
  scroll = false,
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
      data-look={look === 'list' ? undefined : look}
    >
      <legend className="sf-choice-group__label">{label}</legend>
      <Hint id={hintId}>{hint}</Hint>
      <ChoiceOptions look={look} scroll={scroll}>
        {children}
      </ChoiceOptions>
      <ErrorText id={errorId}>{error}</ErrorText>
    </fieldset>
  )
}
