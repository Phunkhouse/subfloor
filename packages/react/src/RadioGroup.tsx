'use client'

import { initChoices } from '@subfloor/core'
import {
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { ChoiceOptions } from './ChoiceOptions'
import { Count } from './Count'
import { given } from './given'
import { describe, ErrorText, Hint } from './Toggle'
import { useEarlyChange } from './useEarlyChange'

export interface RadioOption<V extends string = string> {
  value: V
  label: ReactNode
  /** A quiet line under the label. It is the option's description, and may contain links. */
  hint?: ReactNode
  disabled?: boolean | undefined
  /**
   * The project's own picture, for `look="cards"` or `"tiles"`: screen readers skip it. In a tile
   * it is all that shows, and the label is read only by screen readers.
   */
  media?: ReactNode
  /** A number after the label, such as how many things the option holds; part of its name. */
  count?: ReactNode
}

/**
 * How the options are drawn: rows (the default), cards, square tiles (R-138 to R-141) or chips
 * (R-143 to R-145).
 */
export type RadioGroupLook = 'list' | 'cards' | 'tiles' | 'chips'

/** Where a card's radio sits: before the words (the default) or in its top end corner (R-161). */
export type RadioGroupIndicator = 'start' | 'corner'

export interface RadioGroupProps<V extends string = string> extends Omit<
  ComponentPropsWithoutRef<'fieldset'>,
  'children' | 'defaultValue' | 'role'
> {
  /** The group's title and name. */
  label: ReactNode
  /** Each value only once. */
  options: readonly RadioOption<V>[]
  hint?: ReactNode
  /** What is wrong. While set, the group is `aria-invalid`, whatever you pass. */
  error?: ReactNode
  /** The chosen value when controlled; '' for none yet. */
  value?: V | '' | undefined
  /** The value chosen at first when uncontrolled. */
  defaultValue?: V | undefined
  /**
   * Called with the new value, also once for a choice made before React hydrated. Arrow keys choose
   * at once, as with all radio buttons.
   */
  onValueChange?: ((value: V) => void) | undefined
  /** The form field's name. Without it, the choice is not part of any form. */
  name?: string | undefined
  /** One has to be chosen. The browser checks it only when there is a `name`. */
  required?: boolean | undefined
  /**
   * Rows (`list`, the default), cards with a picture, title and description, square tiles, or
   * chips: pills in rows that wrap, for a filter or a short choice of many.
   */
  look?: RadioGroupLook | undefined
  /** Chips only: one row that scrolls sideways when it does not fit, as a ScrollRow. */
  scroll?: boolean | undefined
  /**
   * Cards only: the radio before the words (`start`, the default) or in the card's top end corner
   * (`corner`), so the picture and words start at the card's edge.
   */
  indicator?: RadioGroupIndicator | undefined
}

/**
 * One choice of a few, all in view: native radio buttons in a `<fieldset>` (decision 0013).
 * `disabled` disables all of them. For two to five short choices in a row, use Segmented.
 * `look="cards"` or `"tiles"` draws them as cards or tiles, with an optional picture each;
 * `look="chips"` as chips, with an optional count each.
 */
export function RadioGroup<V extends string = string>({
  label,
  options,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  look = 'list',
  scroll = false,
  indicator = 'start',
  id: ownId,
  className,
  ...fieldset
}: RadioGroupProps<V>) {
  const autoId = useId()
  const id = ownId ?? `sf${autoId.replaceAll(':', '')}`
  const ref = useRef<HTMLFieldSetElement>(null)
  useLayoutEffect(() => {
    if (ref.current) initChoices(ref.current)
  }, [])
  const { hintId, errorId, describedBy } = describe(
    id,
    hint,
    error,
    fieldset['aria-describedby'],
  )

  const inputs = () => [
    ...(ref.current?.querySelectorAll<HTMLInputElement>('input') ?? []),
  ]
  useEarlyChange<V | ''>({
    read: () => inputs().find((input) => input.checked)?.value as V | undefined,
    write: (kept) => {
      for (const input of inputs()) input.checked = input.value === kept
    },
    value,
    defaultValue,
    report: (early) => {
      if (early !== '') onValueChange?.(early)
    },
  })

  return (
    <fieldset
      {...fieldset}
      ref={ref}
      id={id}
      role="radiogroup"
      className={className ? `sf-choice-group ${className}` : 'sf-choice-group'}
      aria-describedby={describedBy}
      aria-invalid={error ? true : fieldset['aria-invalid']}
      aria-required={required || undefined}
      data-invalid={error ? '' : undefined}
      data-look={look === 'list' ? undefined : look}
      data-indicator={
        look === 'cards' && indicator === 'corner' ? 'corner' : undefined
      }
    >
      <legend className="sf-choice-group__label">{label}</legend>
      <Hint id={hintId}>{hint}</Hint>
      <ChoiceOptions look={look} scroll={scroll}>
        {options.map((option, index) => {
          const optionId = `${id}-${index}`
          const { hintId: optionHint } = describe(optionId, option.hint, null)
          return (
            <div key={option.value} className="sf-choice">
              {look !== 'list' && given(option.media) && (
                <span className="sf-choice__media" aria-hidden="true">
                  {option.media}
                </span>
              )}
              <input
                className="sf-choice__input"
                type="radio"
                id={optionId}
                // Radio buttons need a name to be one group. One made up here must not be submitted:
                // an empty `form` keeps the button out of the form around it.
                name={name ?? autoId}
                form={name === undefined ? '' : undefined}
                value={option.value}
                disabled={option.disabled}
                required={required}
                aria-describedby={optionHint}
                {...(value === undefined
                  ? { defaultChecked: option.value === defaultValue }
                  : { checked: option.value === value })}
                onChange={() => onValueChange?.(option.value)}
              />
              <label className="sf-choice__label" htmlFor={optionId}>
                {option.label}
                {given(option.count) && (
                  <>
                    {' '}
                    <Count className="sf-choice__count">{option.count}</Count>
                  </>
                )}
              </label>
              <Hint id={optionHint}>{option.hint}</Hint>
            </div>
          )
        })}
      </ChoiceOptions>
      <ErrorText id={errorId}>{error}</ErrorText>
    </fieldset>
  )
}
