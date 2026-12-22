import { markDirection, showCurrent } from './scroll-current'

/**
 * Scroll rows (`[data-sf-scroll-row]`) scroll sideways by CSS, which also draws their fade (R-105,
 * R-106). This fills two gaps (docs/SPEC.md):
 *
 * - A row should start at its current item and follow it when it changes (R-107): CSS's
 *   `scroll-initial-target` is in Chromium only, and `scrollIntoView` can move the page too.
 *   scroll-current.ts does it, shared with Segmented. A MutationObserver sees a new current item
 *   from anywhere (React state, a router), so a project calls nothing. Only an input checked by
 *   script tells nobody: then `enhanceScrollRow` is called again, as the React components do.
 * - A labelled row that scrolls with nothing focusable in it cannot be scrolled by keyboard (R-108).
 *   Chromium makes such a row a Tab stop by itself; this does it everywhere.
 */

/**
 * What makes an item current, on the item or its direct child (`li > a`, `label > input`). Not
 * deeper: a pressed toggle inside a card, such as a "favourite" button, does not make it current.
 */
const MARK =
  '[aria-current]:not([aria-current="false"]), [aria-pressed="true"], [aria-selected="true"], :checked'
const CURRENT = `:scope > :is(${MARK}), :scope > :has(> :is(${MARK}))`

/** What can take focus by Tab, roughly: enough to tell whether the row needs to be a Tab stop. */
const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'iframe',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

const enhanced = new WeakSet<HTMLElement>()

/**
 * Rows and items whose size changed: a row may now scroll, or no longer, also when only its items
 * changed (a late web font).
 */
let sizes: ResizeObserver | undefined

/** Whether something in the row can take focus by Tab: not hidden, and not inert. */
function hasFocusable(row: HTMLElement) {
  return [...row.querySelectorAll<HTMLElement>(FOCUSABLE)].some(
    (element) => !element.closest('[inert]') && element.checkVisibility(),
  )
}

function target(row: HTMLElement) {
  return {
    row,
    current: () => row.querySelector<HTMLElement>(CURRENT),
    items: () => row.children,
  }
}

/**
 * A Tab stop only while it is named, scrolls and has nothing focusable (R-108). With focusable items,
 * never one: Firefox makes every row that scrolls a Tab stop. A `tabindex` the project set stays, also
 * one set later: `data-sf-tab-stop` holds the value set here.
 */
function updateTabStop(row: HTMLElement) {
  const now = row.getAttribute('tabindex')
  const ours = now !== null && row.dataset.sfTabStop === now
  if (!ours) {
    delete row.dataset.sfTabStop
    if (now !== null) return
  }
  const named =
    row.hasAttribute('aria-label') || row.hasAttribute('aria-labelledby')
  const stop = hasFocusable(row)
    ? -1
    : named && row.scrollWidth > row.clientWidth + 1
      ? 0
      : undefined
  if (stop === undefined) {
    if (!ours) return
    row.removeAttribute('tabindex')
    delete row.dataset.sfTabStop
  } else if (now !== String(stop)) {
    row.tabIndex = stop
    row.dataset.sfTabStop = String(stop)
  }
}

/**
 * Starts a row at its current item, follows it when another one becomes current, and makes a
 * labelled row that needs it a Tab stop. Safe to call again: it then only follows a new current item,
 * such as an input that a script or React checked, for which there is no event.
 */
export function enhanceScrollRow(row: HTMLElement): void {
  if (enhanced.has(row)) {
    showCurrent(target(row))
    return
  }
  enhanced.add(row)
  markDirection(row)
  sizes ??= new ResizeObserver((entries) => {
    const changed = new Set(
      entries.map((entry) =>
        entry.target.closest<HTMLElement>('[data-sf-scroll-row]'),
      ),
    )
    for (const each of changed) if (each) updateTabStop(each)
  })
  const update = () => {
    showCurrent(target(row))
    updateTabStop(row)
    // The items too: observing again is free, and new ones count.
    for (const item of row.children) sizes!.observe(item)
  }
  sizes.observe(row)
  update()
  // Another item became current, items came and went, the row got its name, or a control in it can
  // take focus or no longer can. The row's own `tabindex` set here comes back once, and changes nothing.
  const changes = new MutationObserver(update)
  changes.observe(row, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [
      'aria-current',
      'aria-pressed',
      'aria-selected',
      'aria-label',
      'aria-labelledby',
      'hidden',
      'inert',
      'disabled',
      'href',
      'tabindex',
    ],
  })
  // A group of choices is disabled as a whole on the fieldset around its row.
  for (
    let group = row.closest('fieldset');
    group;
    group = group.parentElement?.closest('fieldset') ?? null
  )
    changes.observe(group, { attributeFilter: ['disabled'] })
  // A checked input is no attribute.
  row.addEventListener('change', update)
}

/** `enhanceScrollRow` for every `[data-sf-scroll-row]` under `root`. Safe to call again. */
export function initScrollRows(root: ParentNode = document): void {
  for (const row of root.querySelectorAll<HTMLElement>('[data-sf-scroll-row]'))
    enhanceScrollRow(row)
}
