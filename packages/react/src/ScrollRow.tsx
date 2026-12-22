'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/scroll-row.css'
import { enhanceScrollRow } from '@subfloor/core'
import {
  useCallback,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'

export interface ScrollRowProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children'
> {
  /** The element: a `ul` or `ol` takes `li` items. */
  as?: 'div' | 'ul' | 'ol' | undefined
  /**
   * The row's name. It makes a `div` row a `region` (unless you give another `role`), and a Tab stop
   * where it scrolls with nothing focusable in it, so the keyboard can scroll it (R-108).
   */
  label?: string | undefined
  children?: ReactNode
}

/**
 * Items in one row that scrolls sideways when it does not fit, with a fade on a side that has more
 * (R-105, R-106). The core starts it at its current item (`aria-current`, `aria-pressed`,
 * `aria-selected` or a checked input) and follows that item when it changes (R-107). Native props
 * and `ref` go to the row.
 */
export function ScrollRow({
  as = 'div',
  label,
  className,
  role,
  'aria-label': ariaLabel,
  ref,
  children,
  ...rest
}: ScrollRowProps) {
  const row = useRef<HTMLDivElement>(null)
  // After every render: the core sees other changes itself, but React checks an input silently.
  useLayoutEffect(() => {
    if (row.current) enhanceScrollRow(row.current)
  })
  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      row.current = element
      // Returned on purpose: in React 19 what a callback ref returns is its cleanup, so a ref of
      // yours that gives one keeps it.
      if (typeof ref === 'function') return ref(element)
      if (ref) ref.current = element
    },
    [ref],
  )
  // One element type for the props: they are the same for a `div`, `ul` and `ol`.
  const Element = as as 'div'
  return (
    <Element
      {...rest}
      ref={attach}
      role={role ?? defaultRole(as, label)}
      aria-label={label ?? ariaLabel}
      className={className ? `sf-scroll-row ${className}` : 'sf-scroll-row'}
      data-sf-scroll-row=""
    >
      {children}
    </Element>
  )
}

/**
 * A list stays one: WebKit takes the role from a list without bullets, so it is said. A labelled
 * `div` is a region.
 */
function defaultRole(as: string, label: string | undefined) {
  if (as !== 'div') return 'list'
  return label === undefined ? undefined : 'region'
}
