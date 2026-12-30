'use client'

import { setIndeterminate } from '@subfloor/core'
import { useLayoutEffect, useReducer, useRef, type ReactNode } from 'react'
import { Count } from './Count'
import { given } from './given'
import { Toggle, type ToggleInputProps, type ToggleRowProps } from './Toggle'

/** Without a visible label, a checkbox needs a name of its own, and has no hint or error. */
export type CheckboxProps = ToggleInputProps & {
  /**
   * Partly ticked, such as for "all" when only some are. Only how it looks and what is read out:
   * `checked` is still what a form sends. Set by script, so not shown without JavaScript. The box
   * stays partly ticked after a press, also when uncontrolled, until you change this.
   */
  indeterminate?: boolean | undefined
} & (
    | (ToggleRowProps & {
        /** A number after the label, such as in a chip (R-143); part of its name. */
        count?: ReactNode
      })
    | {
        label?: undefined
        count?: undefined
        'aria-label': string
        hint?: undefined
        error?: undefined
        fieldClassName?: undefined
        indicator?: undefined
      }
  )

/** A native checkbox (decision 0013). Native props and `ref` go to the `<input>`. */
export function Checkbox({
  indeterminate = false,
  onChange,
  count,
  ...props
}: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null)
  const [, renderAgain] = useReducer((count: number) => count + 1, 0)
  // After every render: a press ends it in the browser, also when the parent keeps it.
  useLayoutEffect(() => {
    if (input.current) setIndeterminate(input.current, indeterminate)
  })
  return (
    <Toggle
      {...props}
      label={
        given(count) ? (
          <>
            {props.label} <Count className="sf-choice__count">{count}</Count>
          </>
        ) : (
          props.label
        )
      }
      inputRef={input}
      onChange={(event) => {
        onChange?.(event)
        if (indeterminate) renderAgain()
      }}
    />
  )
}
