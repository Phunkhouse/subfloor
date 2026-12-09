import type { ReactNode } from 'react'

/**
 * Whether a `badge` has something to show: not `null`, `undefined`, `false`, `true`, `''` or `0`.
 * `0` too, so `badge={unread && <Count>…</Count>}` draws no ringed zero (a zero you mean to show
 * is `<Count>0</Count>`), and `true`, which React renders as nothing.
 */
export function hasBadge(badge: ReactNode): boolean {
  return (
    badge !== null &&
    badge !== undefined &&
    typeof badge !== 'boolean' &&
    badge !== '' &&
    badge !== 0
  )
}

/**
 * The button's name with its badge (R-136, R-157): its own `aria-label`, through `aria-labelledby`
 * pointing at the button itself, then the badge ("Notices 3 new"). In the name, not the description,
 * because the count is text drawn inside the button, and a name that lacks it fails WCAG 2.5.3 (axe's
 * `label-content-name-mismatch`). A project's own `aria-labelledby` comes first instead.
 */
export function badgeLabelledBy(
  own: string | undefined,
  selfId: string,
  badgeId: string,
): string {
  return `${own || selfId} ${badgeId}`
}

/**
 * The count on an icon-only Button's or ButtonLink's corner (R-136): the @subfloor/core markup. Its
 * id ends the button's `aria-labelledby` (`badgeLabelledBy`). Not exported from the package.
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
