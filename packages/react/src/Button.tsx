'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/button.css'
import { initButtons } from '@subfloor/core'
import {
  useId,
  useLayoutEffect,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'
import { ButtonBadge, badgeLabelledBy, hasBadge } from './ButtonBadge'
import { ButtonContent, type ButtonVariant } from './ButtonContent'

interface ButtonBaseProps extends ComponentPropsWithRef<'button'> {
  /** `secondary` by default. One `primary` per screen or panel; `text` is underlined words in running text. */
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
        badge?: undefined
      }
    | {
        iconOnly: true
        'aria-label': string
        busyLabel?: undefined
        /** Not `text`: underlined words need words (R-165). */
        variant?: Exclude<ButtonVariant, 'text'> | undefined
        /**
         * A `Count` on the button's corner, such as unread notices (R-136). Read as part of its
         * name, after the `aria-label` ("Notices 3 new", R-157); give the Count a `label` that says
         * what it counts, and leave the count out of `aria-label`.
         */
        badge?: ReactNode
      }
  )

/** A native `<button>`, prepared for work in progress (decision 0011). Never a link: ButtonLink. */
export function Button({
  variant = 'secondary',
  busy = false,
  busyLabel,
  iconOnly = false,
  badge,
  type = 'button',
  className,
  children,
  ...button
}: ButtonProps) {
  useLayoutEffect(() => initButtons(), [])
  const badgeId = useId()
  const badged = hasBadge(badge)

  return (
    <button
      {...button}
      type={type}
      className={className ? `sf-button ${className}` : 'sf-button'}
      data-variant={variant}
      data-icon-only={iconOnly ? '' : undefined}
      aria-busy={busy || button['aria-busy']}
      aria-disabled={busy || button['aria-disabled']}
      // With a badge, the button names itself and the badge (R-157), so it needs an id.
      id={badged ? (button.id ?? `${badgeId}self`) : button.id}
      aria-labelledby={
        badged
          ? badgeLabelledBy(
              button['aria-labelledby'],
              button.id ?? `${badgeId}self`,
              badgeId,
            )
          : button['aria-labelledby']
      }
    >
      <ButtonContent busyLabel={busyLabel}>{children}</ButtonContent>
      {badged && <ButtonBadge id={badgeId}>{badge}</ButtonBadge>}
    </button>
  )
}
