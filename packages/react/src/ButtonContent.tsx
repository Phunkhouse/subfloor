import type { ReactNode } from 'react'

export type ButtonVariant =
  'primary' | 'secondary' | 'quiet' | 'danger' | 'text'

/**
 * The words of a Button or ButtonLink and, always there to keep the width, what replaces them while
 * it is busy (R-44): the @subfloor/core markup. Not exported from the package.
 */
export function ButtonContent({
  children,
  busyLabel,
}: {
  children?: ReactNode
  busyLabel?: ReactNode
}) {
  return (
    <>
      <span className="sf-button__label">{children}</span>
      <span className="sf-button__busy">
        <span className="sf-button__spinner" aria-hidden="true" />
        {busyLabel ? (
          <span className="sf-button__busy-label">{busyLabel}</span>
        ) : null}
      </span>
    </>
  )
}
