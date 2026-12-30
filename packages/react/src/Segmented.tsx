'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/segmented.css'
import { enhanceSegmented } from '@subfloor/core'
import {
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { SegmentedContent, type SegmentedExtras } from './SegmentedContent'
import { useEarlyChange } from './useEarlyChange'

export interface SegmentedOption<
  V extends string = string,
> extends SegmentedExtras {
  value: V
  label: ReactNode
  disabled?: boolean | undefined
}

export interface SegmentedProps<V extends string = string> extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue' | 'role' | 'aria-label'
> {
  /** The group's accessible name, such as "Group by". An `aria-labelledby` you pass wins. */
  label: string
  /** Two to five short choices in one row; with `wrap`, up to about eight. For more, a Select. */
  options: readonly SegmentedOption<V>[]
  /** The chosen value when controlled. */
  value?: V | undefined
  /** The value chosen at first when uncontrolled. */
  defaultValue?: V | undefined
  /** Called with the new value. Arrow keys choose at once, as with all radio buttons. */
  onValueChange?: ((value: V) => void) | undefined
  /** The form field's name. Without it, the choice is not part of any form. */
  name?: string | undefined
  /** Disables every choice. */
  disabled?: boolean | undefined
  /**
   * Equal columns that wrap into rows instead of one row that scrolls (R-153). Set the columns with
   * `--sf-segmented-columns` or their least width with `--sf-segmented-wrap-min-width`. `words`:
   * each choice as wide as its words, wrapping when they do not fit (R-221).
   */
  wrap?: boolean | 'words' | undefined
  /**
   * The value the page loaded with, such as one saved on the server: its choice is marked apart
   * from the chosen one until it is sent (R-155).
   */
  current?: V | undefined
  /** Words read after the `current` choice's name by screen readers only, such as "(saved)". */
  currentLabel?: string | undefined
}

/**
 * A choice that changes the page in place, or a form value: native radio buttons in a row
 * (decision 0008). For choices that change the address, use SegmentedLinks.
 */
export function Segmented<V extends string = string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  disabled,
  wrap,
  current,
  currentLabel,
  className,
  ...rest
}: SegmentedProps<V>) {
  const autoName = useId()
  const ref = useRef<HTMLDivElement>(null)
  // After every render: `value` may have changed from outside. Otherwise it does nothing.
  useLayoutEffect(() => {
    if (ref.current) enhanceSegmented(ref.current)
  })

  const inputs = () => [...(ref.current?.querySelectorAll('input') ?? [])]
  useEarlyChange<V>({
    read: () => inputs().find((input) => input.checked)?.value as V | undefined,
    write: (kept) => {
      for (const input of inputs()) input.checked = input.value === kept
    },
    value,
    defaultValue,
    report: onValueChange,
  })

  return (
    <div
      {...rest}
      ref={ref}
      role="radiogroup"
      aria-label={label}
      className={className ? `sf-segmented ${className}` : 'sf-segmented'}
      data-sf-segmented=""
      data-wrap={wrap === 'words' ? 'words' : wrap ? '' : undefined}
    >
      {/* Not a Tab stop of its own: Firefox makes a row that scrolls one. */}
      <div className="sf-segmented__row" tabIndex={-1}>
        {options.map((option) => (
          <label
            key={option.value}
            className="sf-segmented__item"
            data-current={
              current !== undefined && option.value === current ? '' : undefined
            }
          >
            <input
              className="sf-segmented__input"
              type="radio"
              // Radio buttons need a name to be one group. One made up here must not be submitted:
              // an empty `form` keeps the button out of the form around it.
              name={name ?? autoName}
              form={name === undefined ? '' : undefined}
              value={option.value}
              disabled={disabled || option.disabled}
              {...(value === undefined
                ? { defaultChecked: option.value === defaultValue }
                : { checked: option.value === value })}
              onChange={() => onValueChange?.(option.value)}
            />
            <SegmentedContent
              label={<span>{option.label}</span>}
              count={option.count}
              countLabel={option.countLabel}
              countTone={option.countTone}
              countStrong={option.countStrong}
              mark={option.mark}
            />
            {current !== undefined &&
              option.value === current &&
              currentLabel !== undefined &&
              currentLabel !== '' && (
                <span className="sf-segmented__current-label">
                  {` ${currentLabel}`}
                </span>
              )}
          </label>
        ))}
      </div>
    </div>
  )
}
