'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/mobile-nav.css'
import '@subfloor/core/styles/caret.css'
import { createMobileNav } from '@subfloor/core'
import {
  useEffect,
  useId,
  useRef,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react'
import { Dialog, type DialogPlacement, type DialogProps } from './Dialog'
import { given } from './given'

export interface MobileNavLink {
  href: string
  label: ReactNode
  /** Marks the current page (`aria-current="page"`). */
  current?: boolean
}

/** A submenu: a native `<details>` with its label and links, open while one of them is current. */
export interface MobileNavGroup {
  label: ReactNode
  links: MobileNavLink[]
  /** Open from the start. Default: when one of its links is current. */
  open?: boolean
}

export type MobileNavItem = MobileNavLink | MobileNavGroup

const isGroup = (item: MobileNavItem): item is MobileNavGroup => 'links' in item

export type MobileNavLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  children: ReactNode
}

export interface MobileNavProps extends Omit<
  DialogProps,
  'placement' | 'title' | 'swipeToClose'
> {
  /** The heading; it also names the dialog and the `<nav>`. Default "Menu". */
  title?: ReactNode
  /**
   * Your logo, drawn in the header in place of the title, which still names the menu (R-220). At the
   * size you draw it; hidden from screen readers, so put no link in it.
   */
  logo?: ReactNode
  /** `end` (default) or `start`, or `top`: full width under the `<header>` around its toggle. */
  placement?: 'start' | 'end' | 'top'
  /** Links, and groups of links (submenus, one level). */
  links?: MobileNavItem[]
  /** Renders each link, e.g. `(props) => <Link {...props} />` for the Next.js router. */
  renderLink?: (props: MobileNavLinkProps) => ReactNode
  /** A media query; the menu closes once it matches, e.g. `(min-width: 768px)`. */
  closeAt?: string
}

/**
 * The phone menu: the @subfloor/core dialog with a list of links, handed to `createMobileNav`. A
 * followed link closes it (`onOpenChange(false, 'navigate')`). The behaviour lives in the core.
 */
export function MobileNav({
  id,
  title = 'Menu',
  logo,
  placement = 'end',
  links = [],
  renderLink = (props) => <a {...props} />,
  closeAt,
  closeLabel = 'Close menu',
  className,
  children,
  ...rest
}: MobileNavProps) {
  const autoId = useId()
  const dialogId = id ?? `sf${autoId.replaceAll(':', '')}`
  const mounted = useRef(false)

  // Runs after the Dialog's own effect has created the dialog behaviour.
  useEffect(() => {
    const element = document.getElementById(dialogId)
    if (!(element instanceof HTMLDialogElement)) return
    mounted.current = true
    const nav = createMobileNav(element)
    return () => {
      mounted.current = false
      // As in Dialog: Strict Mode sets up again at once, and must not close an open menu.
      queueMicrotask(() => {
        if (!mounted.current) nav.destroy()
      })
    }
  }, [dialogId])

  const link = (item: MobileNavLink) =>
    renderLink({
      href: item.href,
      className: 'sf-mobile-nav__link',
      'aria-current': item.current ? 'page' : undefined,
      children: item.label,
    })

  return (
    <Dialog
      {...rest}
      id={dialogId}
      title={
        given(logo) ? (
          <>
            <span className="sf-mobile-nav__logo" aria-hidden="true">
              {logo}
            </span>
            <span className="sf-mobile-nav__name">{title}</span>
          </>
        ) : (
          title
        )
      }
      // `top` is the mobile nav's own placement, styled by mobile-nav.css.
      placement={placement as DialogPlacement}
      closeLabel={closeLabel}
      className={className ? `sf-mobile-nav ${className}` : 'sf-mobile-nav'}
      data-sf-mobile-nav=""
      data-sf-close-at={closeAt}
    >
      <nav className="sf-mobile-nav__nav" aria-labelledby={`${dialogId}-title`}>
        {links.length > 0 ? (
          <ul className="sf-mobile-nav__list">
            {links.map((item, index) =>
              isGroup(item) ? (
                <li
                  // By label where it is text, so a reordered list keeps each group's state.
                  key={
                    typeof item.label === 'string'
                      ? `group:${item.label}`
                      : `group-${index}`
                  }
                >
                  <details
                    className="sf-mobile-nav__group"
                    open={
                      item.open ?? item.links.some((child) => child.current)
                    }
                  >
                    <summary className="sf-mobile-nav__summary">
                      {item.label}
                      <span className="sf-caret" aria-hidden="true" />
                    </summary>
                    <ul className="sf-mobile-nav__sublist">
                      {item.links.map((child) => (
                        <li key={child.href}>{link(child)}</li>
                      ))}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={item.href}>{link(item)}</li>
              ),
            )}
          </ul>
        ) : null}
        {children}
      </nav>
    </Dialog>
  )
}
