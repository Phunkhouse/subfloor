'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/segmented.css'
import { enhanceSegmented } from '@subfloor/core'
import {
  Fragment,
  useCallback,
  useLayoutEffect,
  useRef,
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
  /** The row's accessible name, such as "Analytics". An `aria-labelledby` you pass wins. */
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
  // A nav or a div: a ref callback takes either.
  const element = useRef<HTMLElement | null>(null)
  const ref = useCallback((node: HTMLElement | null) => {
    element.current = node
  }, [])
  // After every render: a router may have changed the current link. Otherwise it does nothing.
  useLayoutEffect(() => {
    if (element.current) enhanceSegmented(element.current)
  })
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
        {links.map((link, index) => (
          // Two links may have the same address.
          <Fragment key={index}>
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
