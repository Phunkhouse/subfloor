'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/button.css'
import { initButtons } from '@subfloor/core'
import {
  useLayoutEffect,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'
import { ButtonContent, type ButtonVariant } from './ButtonContent'

interface ButtonBaseProps extends ComponentPropsWithRef<'button'> {
  /** `secondary` by default. One `primary` per screen or panel. */
  variant?: ButtonVariant | undefined
  /** Work in progress: the button keeps focus, and presses (also its `onClick`) and submits with it are blocked. */
  busy?: boolean | undefined
}

/** A square button with only an icon needs a name of its own. */
export type ButtonProps = ButtonBaseProps &
  (
    | {
        iconOnly?: false | undefined
        /** What is happening, such as "Saving…": shown while busy, without changing the width. */
        busyLabel?: ReactNode
      }
    | { iconOnly: true; 'aria-label': string; busyLabel?: undefined }
  )

/** A native `<button>`, prepared for work in progress (decision 0011). Never a link: ButtonLink. */
export function Button({
  variant = 'secondary',
  busy = false,
  busyLabel,
  iconOnly = false,
  type = 'button',
  className,
  children,
  ...button
}: ButtonProps) {
  useLayoutEffect(() => initButtons(), [])

  return (
    <button
      {...button}
      type={type}
      className={className ? `sf-button ${className}` : 'sf-button'}
      data-variant={variant}
      data-icon-only={iconOnly ? '' : undefined}
      aria-busy={busy || button['aria-busy']}
      aria-disabled={busy || button['aria-disabled']}
    >
      <ButtonContent busyLabel={busyLabel}>{children}</ButtonContent>
    </button>
  )
}
