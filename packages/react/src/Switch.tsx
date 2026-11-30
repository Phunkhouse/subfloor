'use client'

import { Toggle, type ToggleInputProps, type ToggleRowProps } from './Toggle'

export type SwitchProps = ToggleInputProps & ToggleRowProps

/**
 * A setting that is on or off: a native checkbox with `role="switch"` (decision 0013). Saving is
 * up to you. Native props and `ref` go to the `<input>`.
 */
export function Switch(props: SwitchProps) {
  return <Toggle {...props} role="switch" />
}
