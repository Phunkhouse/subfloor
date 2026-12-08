import type { ReactNode } from 'react'

/** Whether a `badge` has something to show: not `null`, `undefined`, `false` or `''`. */
export function hasBadge(badge: ReactNode): boolean {
  return (
    badge !== null && badge !== undefined && badge !== false && badge !== ''
  )
}

/** The button's own `aria-describedby`, then the badge's id (R-136). */
export function describedBy(
  own: string | undefined,
  badgeId: string | false,
): string | undefined {
  return [own, badgeId].filter(Boolean).join(' ') || undefined
}

/**
 * The count on an icon-only Button's or ButtonLink's corner (R-136): the @subfloor/core markup. Its
 * id is the button's description, because an icon-only button's name is its `aria-label`, which a
 * count inside it would not change. Not exported from the package.
 */
export function ButtonBadge({
  id,
  children,
}: {
  id: string
  children: ReactNode
}) {
  return (
    <span id={id} className="sf-button__badge">
      {children}
    </span>
  )
}
