'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/caret.css'
import '@subfloor/core/styles/popover.css'
import '@subfloor/core/styles/button.css'
import '@subfloor/core/styles/trigger.css'
import '@subfloor/core/styles/menu.css'
import { createMenu } from '@subfloor/core'
import {
  Fragment,
  useId,
  useLayoutEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import type { ButtonVariant } from './ButtonContent'
import type { PopoverPlacement } from './placement'

export type MenuItem =
  | {
      /** The visible words; also what typeahead matches. */
      label: string
      /** An action, chosen by click, Enter or Space. */
      onSelect?: () => void
      /** A link instead of an action. */
      href?: string
      /**
       * A decorative icon before the words: an element (an `<svg>` or a `<span>`), not bare text, so
       * that with a `description` it stands beside both lines.
       */
      icon?: ReactNode
      /**
       * A quieter line under the words. Screen readers hear it after the item's name; typeahead and
       * the name use the words only (R-100).
       */
      description?: string
      disabled?: boolean
      /** Destructive: drawn in the danger colour. */
      danger?: boolean
    }
  | 'separator'

export type MenuLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  children: ReactNode
}

export interface MenuProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'popover' | 'children'
> {
  /** The button's content. */
  label: ReactNode
  /** The menu's accessible name (and the button's, when `label` is an icon). */
  menuLabel: string
  items: MenuItem[]
  /** Adds the kit's caret after the button's content; it turns while open. */
  caret?: boolean
  /** Where it opens; it flips at a screen edge. */
  placement?: PopoverPlacement
  /** Props for the button. */
  triggerProps?: ComponentPropsWithoutRef<'button'>
  /**
   * Draws the button as a kit Button of this variant (`sf-button` with `data-variant`, its content
   * in `sf-button__label`), with the same focus ring, hover and pressed colours. Without it, the
   * button has no look of the kit's (R-163).
   */
  triggerVariant?: Exclude<ButtonVariant, 'text'>
  /** Renders link items, e.g. `(props) => <Link {...props} />` for the Next.js router. */
  renderLink?: (props: MenuLinkProps) => ReactNode
}

/**
 * The action menu (WAI-ARIA menu button): the @subfloor/core menu markup, handed to `createMenu`,
 * which owns the keyboard, focus and closing. It renders closed on the server.
 */
export function Menu({
  label,
  menuLabel,
  items,
  caret = false,
  placement = 'bottom-start',
  triggerProps,
  triggerVariant,
  renderLink = (props) => <a {...props} />,
  className,
  id,
  style,
  ...rest
}: MenuProps) {
  const autoId = useId()
  const menuId = id ?? `sf${autoId.replaceAll(':', '')}`
  const anchor = `--sf-anchor-${menuId}`
  const ref = useRef<HTMLDivElement>(null)
  const mounted = useRef(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    mounted.current = true
    const menu = createMenu(element)
    return () => {
      mounted.current = false
      // As in Popover: Strict Mode sets up again at once, and must not close an open menu.
      queueMicrotask(() => {
        if (!mounted.current) menu.destroy()
      })
    }
  }, [])

  return (
    <>
      <button
        type="button"
        {...triggerProps}
        id={triggerProps?.id ?? `${menuId}-trigger`}
        className={
          triggerVariant
            ? triggerProps?.className
              ? `sf-button ${triggerProps.className}`
              : 'sf-button'
            : triggerProps?.className
        }
        {...(triggerVariant ? { 'data-variant': triggerVariant } : {})}
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-controls={menuId}
        style={{ anchorName: anchor, ...triggerProps?.style }}
      >
        {triggerVariant ? (
          <span className="sf-button__label">
            {label}
            {caret ? <span className="sf-caret" aria-hidden="true" /> : null}
          </span>
        ) : (
          <>
            {label}
            {caret ? <span className="sf-caret" aria-hidden="true" /> : null}
          </>
        )}
      </button>
      <div
        {...rest}
        ref={ref}
        id={menuId}
        popover="auto"
        role="menu"
        aria-label={menuLabel}
        className={
          className ? `sf-popover sf-menu ${className}` : 'sf-popover sf-menu'
        }
        data-sf-menu=""
        data-placement={placement}
        style={{ positionAnchor: anchor, ...style }}
      >
        {items.map((item, index) => {
          if (item === 'separator')
            return (
              <hr key={index} className="sf-menu__separator" role="separator" />
            )
          const describedBy = item.description
            ? `${menuId}-item-${index}-description`
            : undefined
          const shared = {
            className: 'sf-menu__item',
            role: 'menuitem',
            tabIndex: -1,
            'aria-disabled': item.disabled ? ('true' as const) : undefined,
            'aria-describedby': describedBy,
            'data-danger': item.danger ? '' : undefined,
          }
          const content = describedBy ? (
            <>
              {item.icon}
              <span className="sf-menu__label">{item.label}</span>
              <span
                className="sf-menu__description"
                id={describedBy}
                aria-hidden="true"
              >
                {item.description}
              </span>
            </>
          ) : item.icon ? (
            <>
              {item.icon}
              <span className="sf-menu__label">{item.label}</span>
            </>
          ) : (
            item.label
          )
          if (item.href)
            return (
              <Fragment key={index}>
                {renderLink({ ...shared, href: item.href, children: content })}
              </Fragment>
            )
          return (
            <button
              key={index}
              type="button"
              {...shared}
              onClick={item.disabled ? undefined : item.onSelect}
            >
              {content}
            </button>
          )
        })}
      </div>
    </>
  )
}
