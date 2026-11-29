/**
 * Segmented rows (`[data-sf-segmented]`) are native radio buttons or links: choosing, the keyboard
 * and forms are the browser's. This fills two gaps (docs/SPEC.md):
 *
 * - A row too long for its place should start at its current choice (R-39). CSS does that
 *   (`scroll-initial-target`) only in Chromium so far. `scrollIntoView` is no help, as it can scroll
 *   the page as well as the row.
 * - WebKit drops `:focus-visible` from a radio button that an arrow key focused. The kit draws the
 *   focus ring of its hidden radio buttons itself, so it would be lost (R-37).
 */

const CURRENT =
  '.sf-segmented__item:is(:has(:checked), [aria-current]:not([aria-current="false"]))'

let listening = false

/** Marks a radio button that an arrow key focused with `data-sf-focus`, until it loses focus. */
function markArrowFocus() {
  if (listening) return
  listening = true
  let arrow = false
  const isInput = (target: EventTarget | null): target is HTMLInputElement =>
    target instanceof HTMLInputElement &&
    target.classList.contains('sf-segmented__input')

  document.addEventListener(
    'keydown',
    (event) => {
      arrow = event.key.startsWith('Arrow') && isInput(event.target)
    },
    true,
  )
  // Focus that comes later, by a press or from a script, was not moved by that key.
  for (const type of ['keyup', 'pointerdown'])
    document.addEventListener(type, () => (arrow = false), true)
  document.addEventListener('focusin', (event) => {
    if (arrow && isInput(event.target)) event.target.dataset.sfFocus = ''
  })
  document.addEventListener('focusout', (event) => {
    if (isInput(event.target)) delete event.target.dataset.sfFocus
  })
}

/**
 * Scrolls a row to its current choice, and never the page. A row that has already been scrolled,
 * by the user or by the browser, stays as it is; so does one that shows its current choice whole.
 */
function showCurrent(element: HTMLElement) {
  const row = element.querySelector<HTMLElement>('.sf-segmented__row')
  const current = row?.querySelector<HTMLElement>(CURRENT)
  if (!row || !current || row.scrollLeft !== 0) return
  const outer = row.getBoundingClientRect()
  const inner = current.getBoundingClientRect()
  // Half a pixel of room: positions can be fractional.
  if (inner.left >= outer.left - 0.5 && inner.right <= outer.right + 0.5) return
  // A difference, not a position: it is right in right-to-left rows too.
  row.scrollBy({
    left: (inner.left + inner.right - outer.left - outer.right) / 2,
    behavior: 'instant',
  })
}

/** Shows a row's current choice, and keeps the focus ring after arrow keys. Safe to call again. */
export function enhanceSegmented(element: HTMLElement): void {
  markArrowFocus()
  showCurrent(element)
}

/** `enhanceSegmented` for every `[data-sf-segmented]` under `root`. Safe to call again. */
export function initSegmented(root: ParentNode = document): void {
  for (const element of root.querySelectorAll<HTMLElement>(
    '[data-sf-segmented]',
  ))
    enhanceSegmented(element)
}
