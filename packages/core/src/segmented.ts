import { keepArrowFocus } from './arrow-focus'
import { markDirection, showCurrent } from './scroll-current'

/**
 * Segmented rows (`[data-sf-segmented]`) are native radio buttons or links: choosing, the keyboard
 * and forms are the browser's. This fills three gaps (docs/SPEC.md):
 *
 * - A row too long for its place should start at its current choice (R-39), and keep it in view
 *   when a late web font changes the widths (R-48): scroll-current.ts, shared with ScrollRow.
 * - WebKit loses the focus ring of a radio button that an arrow key focused (R-37; arrow-focus.ts).
 */

const CURRENT =
  '.sf-segmented__item:is(:has(:checked), [aria-current]:not([aria-current="false"]))'

let listening = false

/** One listener for every row: it follows the user's own choices. */
function listen() {
  keepArrowFocus()
  if (listening) return
  listening = true
  // The choice is no longer new: a later call must not scroll back to it.
  document.addEventListener('change', (event) => {
    const target = event.target
    if (
      !(target instanceof HTMLInputElement) ||
      !target.classList.contains('sf-segmented__input')
    )
      return
    const element = target.closest<HTMLElement>('[data-sf-segmented]')
    if (element) show(element)
  })
}

function show(element: HTMLElement) {
  const row = element.querySelector<HTMLElement>('.sf-segmented__row')
  if (!row) return
  showCurrent({
    row,
    current: () => row.querySelector<HTMLElement>(CURRENT),
    items: () => row.querySelectorAll('.sf-segmented__item'),
  })
}

/**
 * Shows a row's current choice, and keeps the focus ring after arrow keys. Call it again after the
 * current choice changed from outside, such as by a router; otherwise another call does nothing.
 */
export function enhanceSegmented(element: HTMLElement): void {
  listen()
  const row = element.querySelector<HTMLElement>('.sf-segmented__row')
  if (row) markDirection(row)
  show(element)
}

/** `enhanceSegmented` for every `[data-sf-segmented]` under `root`. Safe to call again. */
export function initSegmented(root: ParentNode = document): void {
  for (const element of root.querySelectorAll<HTMLElement>(
    '[data-sf-segmented]',
  ))
    enhanceSegmented(element)
}
