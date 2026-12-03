import { markDirection, showCurrent } from './scroll-current'

/**
 * Scroll rows (`[data-sf-scroll-row]`) scroll sideways by CSS, which also draws their fade (R-105,
 * R-106). This fills two gaps (docs/SPEC.md):
 *
 * - A row should start at its current item and follow it when it changes (R-107): CSS's
 *   `scroll-initial-target` is in Chromium only, and `scrollIntoView` can move the page too.
 *   scroll-current.ts does it, shared with Segmented. A MutationObserver sees a new current item
 *   from anywhere (React state, a router), so a project calls nothing.
 * - A labelled row that scrolls with nothing focusable in it cannot be scrolled by keyboard (R-108).
 *   Chromium makes such a row a Tab stop by itself; this does it everywhere.
 */

/** What makes an item current, on the item or inside it. */
const MARK =
  '[aria-current]:not([aria-current="false"]), [aria-pressed="true"], [aria-selected="true"], :checked'
const CURRENT = `:scope > :is(${MARK}), :scope > :has(${MARK})`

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

/** Rows whose size changed: they may now scroll, or no longer. */
let sizes: ResizeObserver | undefined

function target(row: HTMLElement) {
  return {
    row,
    current: () => row.querySelector<HTMLElement>(CURRENT),
    items: () => row.children,
  }
}

/**
 * A Tab stop only while it is named, scrolls and has nothing focusable (R-108). With focusable items,
 * never one: Firefox makes every row that scrolls a Tab stop. A `tabindex` the project set stays.
 */
function updateTabStop(row: HTMLElement) {
  const ours = row.dataset.sfTabStop !== undefined
  if (!ours && row.hasAttribute('tabindex')) return
  const named =
    row.hasAttribute('aria-label') || row.hasAttribute('aria-labelledby')
  const stop = row.querySelector(FOCUSABLE)
    ? -1
    : named && row.scrollWidth > row.clientWidth + 1
      ? 0
      : undefined
  if (stop === undefined) {
    if (!ours) return
    row.removeAttribute('tabindex')
    delete row.dataset.sfTabStop
  } else if (!ours || row.tabIndex !== stop) {
    row.tabIndex = stop
    row.dataset.sfTabStop = ''
  }
}

/**
 * Starts a row at its current item, follows it when another one becomes current, and makes a
 * labelled row that needs it a Tab stop. Once per row; another call does nothing.
 */
export function enhanceScrollRow(row: HTMLElement): void {
  if (enhanced.has(row)) return
  enhanced.add(row)
  markDirection(row)
  const update = () => {
    showCurrent(target(row))
    updateTabStop(row)
  }
  update()
  // Another item became current, or items came and went.
  new MutationObserver(update).observe(row, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['aria-current', 'aria-pressed', 'aria-selected'],
  })
  // A checked input is no attribute.
  row.addEventListener('change', update)
  sizes ??= new ResizeObserver((entries) => {
    for (const entry of entries) updateTabStop(entry.target as HTMLElement)
  })
  sizes.observe(row)
}

/** `enhanceScrollRow` for every `[data-sf-scroll-row]` under `root`. Safe to call again. */
export function initScrollRows(root: ParentNode = document): void {
  for (const row of root.querySelectorAll<HTMLElement>('[data-sf-scroll-row]'))
    enhanceScrollRow(row)
}
