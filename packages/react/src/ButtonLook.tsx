// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/button.css'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { ButtonVariant } from './ButtonContent'

export interface ButtonLookProps extends ComponentPropsWithRef<'span'> {
  /** `secondary` by default. */
  variant?: ButtonVariant | undefined
  /** Square, for an icon alone. The link around it carries the name. */
  iconOnly?: boolean | undefined
  children?: ReactNode
}

/**
 * A Button's look, without being one, for inside a bigger link or button: the whole row or bar is
 * the control, and a button or link cannot sit inside it (R-99). A `<span>`: no role, no focus. It
 * shows its hover and pressed colours with the link around it.
 */
export function ButtonLook({
  variant = 'secondary',
  iconOnly = false,
  className,
  children,
  ...rest
}: ButtonLookProps) {
  return (
    <span
      {...rest}
      className={className ? `sf-button ${className}` : 'sf-button'}
      data-look=""
      data-variant={variant}
      data-icon-only={iconOnly ? '' : undefined}
    >
      <span className="sf-button__label">{children}</span>
    </span>
  )
}
