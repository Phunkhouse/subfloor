'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/segmented.css'
import { enhanceSegmented } from '@subfloor/core'
import { SegmentedContent, type SegmentedExtras } from './SegmentedContent'
import {
  Fragment,
  useCallback,
  useLayoutEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'

export interface SegmentedLink extends SegmentedExtras {
  href: string
  label: ReactNode
  /** The page or view now shown. */
  current?: boolean | undefined
  /**
   * What makes this link the same link from one render to the next (R-131). Not needed when every
   * link has its own address, which is the key then; give one when two links share an address and
   * the row's links come and go. Not passed to `renderLink`.
   */
  key?: string | undefined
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
  /**
   * Equal columns that wrap into rows instead of one row that scrolls (R-153). Set the columns with
   * `--sf-segmented-columns` or their least width with `--sf-segmented-wrap-min-width`. `words`:
   * each choice as wide as its words, wrapping when they do not fit (R-221).
   */
  wrap?: boolean | 'words' | undefined
  /** Renders each link, e.g. `(props) => <Link {...props} />` for the Next.js router. */
  renderLink?: ((props: SegmentedLinkProps) => ReactNode) | undefined
}

/** Choices that change the address: links in the look of Segmented (decision 0008). */
export function SegmentedLinks({
  label,
  links,
  kind = 'page',
  wrap,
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
  // R-131: a link that keeps its element while one before it comes or goes keeps a press already
  // under way. Its own key, else its address when no other link without a key shares it, else its
  // position (two links may have the same address, R-36). Prefixed, so the three never collide.
  const addresses = links.filter((link) => link.key === undefined)
  const unique =
    new Set(addresses.map((link) => link.href)).size === addresses.length
  const keyOf = (link: SegmentedLink, index: number) =>
    link.key !== undefined
      ? `key:${link.key}`
      : unique
        ? `href:${link.href}`
        : `index:${index}`

  return (
    <Row
      {...rest}
      ref={ref}
      role={kind === 'page' ? undefined : 'group'}
      aria-label={label}
      className={className ? `sf-segmented ${className}` : 'sf-segmented'}
      data-sf-segmented=""
      data-wrap={wrap === 'words' ? 'words' : wrap ? '' : undefined}
    >
      {/* Not a Tab stop of its own: Firefox makes a row that scrolls one. */}
      <div className="sf-segmented__row" tabIndex={-1}>
        {links.map((link, index) => (
          <Fragment key={keyOf(link, index)}>
            {renderLink({
              href: link.href,
              className: 'sf-segmented__item',
              'aria-current': link.current
                ? kind === 'page'
                  ? 'page'
                  : 'true'
                : undefined,
              children: (
                <SegmentedContent
                  label={link.label}
                  count={link.count}
                  countLabel={link.countLabel}
                  countTone={link.countTone}
                  countStrong={link.countStrong}
                  mark={link.mark}
                />
              ),
            })}
          </Fragment>
        ))}
      </div>
    </Row>
  )
}
