'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/segmented.css'
import { enhanceSegmented } from '@subfloor/core'
import {
  Fragment,
  useCallback,
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'

export interface SegmentedLink {
  href: string
  label: ReactNode
  /** The page or view now shown. */
  current?: boolean | undefined
}

export type SegmentedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  children: ReactNode
}

export interface SegmentedLinksProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'role' | 'aria-label'
> {
  /** The accessible name of the row, such as "Analytics". */
  label: string
  links: readonly SegmentedLink[]
  /**
   * `page` (default): links between pages, in a `<nav>`, with `aria-current="page"`. `view`: views
   * of the same page, in a group, with `aria-current="true"`.
   */
  kind?: 'page' | 'view' | undefined
  /** Renders each link, e.g. `(props) => <Link {...props} />` for the Next.js router. */
  renderLink?: ((props: SegmentedLinkProps) => ReactNode) | undefined
}

/** Choices that change the address: links in the look of Segmented (decision 0008). */
export function SegmentedLinks({
  label,
  links,
  kind = 'page',
  renderLink = (props) => <a {...props} />,
  className,
  ...rest
}: SegmentedLinksProps) {
  // Runs when the element mounts, before the page is painted.
  const ref = useCallback((element: HTMLElement | null) => {
    if (element) enhanceSegmented(element)
  }, [])
  const Row = kind === 'page' ? 'nav' : 'div'

  return (
    <Row
      {...rest}
      ref={ref}
      role={kind === 'page' ? undefined : 'group'}
      aria-label={label}
      className={className ? `sf-segmented ${className}` : 'sf-segmented'}
      data-sf-segmented=""
    >
      {/* Not a Tab stop of its own: Firefox makes a row that scrolls one. */}
      <div className="sf-segmented__row" tabIndex={-1}>
        {links.map((link) => (
          <Fragment key={link.href}>
            {renderLink({
              href: link.href,
              className: 'sf-segmented__item',
              'aria-current': link.current
                ? kind === 'page'
                  ? 'page'
                  : 'true'
                : undefined,
              children: link.label,
            })}
          </Fragment>
        ))}
      </div>
    </Row>
  )
}
