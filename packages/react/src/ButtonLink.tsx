'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/button.css'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { ButtonContent, type ButtonVariant } from './ButtonContent'

export type ButtonLinkRenderProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  children: ReactNode
  'data-variant': ButtonVariant
  'data-icon-only'?: '' | undefined
}

interface ButtonLinkBaseProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  /** `secondary` by default. */
  variant?: ButtonVariant | undefined
  /**
   * The page it opens is loading. It only shows that: clicks still work. Inside `next/link`, a
   * `<span data-sf-pending hidden />` among the children, rendered while `useLinkStatus()` is
   * pending, does the same.
   */
  pending?: boolean | undefined
  /**
   * Renders the link, e.g. `(props) => <Link {...props} />` for the Next.js router. A function, so
   * pass it from a client component (`'use client'`), not a Server Component.
   */
  renderLink?: ((props: ButtonLinkRenderProps) => ReactNode) | undefined
}

/** A square link with only an icon needs a name of its own. */
export type ButtonLinkProps = ButtonLinkBaseProps &
  ({ iconOnly?: false | undefined } | { iconOnly: true; 'aria-label': string })

/** A real link that looks like a Button (decision 0011). */
export function ButtonLink({
  variant = 'secondary',
  pending = false,
  iconOnly = false,
  renderLink = (props) => <a {...props} />,
  className,
  children,
  ...link
}: ButtonLinkProps) {
  return renderLink({
    ...link,
    className: className ? `sf-button ${className}` : 'sf-button',
    'data-variant': variant,
    'data-icon-only': iconOnly ? '' : undefined,
    'aria-busy': pending || link['aria-busy'],
    children: <ButtonContent>{children}</ButtonContent>,
  })
}
