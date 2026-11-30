/**
 * Segmented rows (`[data-sf-segmented]`) are native radio buttons or links: choosing, the keyboard
 * and forms are the browser's. This fills three gaps (docs/SPEC.md):
 *
 * - A row too long for its place should start at its current choice (R-39). CSS does that
 *   (`scroll-initial-target`) only in Chromium so far. `scrollIntoView` is no help, as it can scroll
 *   the page as well as the row.
 * - A web font that arrives after that changes the widths, and the current choice can end up cut
 *   off (R-48). Only `scroll-initial-target` follows that by itself.
 * - WebKit drops `:focus-visible` from a radio button that an arrow key focused. The kit draws the
 *   focus ring of its hidden radio buttons itself, so it would be lost (R-37).
 */

const CURRENT =
  '.sf-segmented__item:is(:has(:checked), [aria-current]:not([aria-current="false"]))'

let listening = false

/**
 * One set of listeners for every row: they mark a radio button that an arrow key focused with
 * `data-sf-focus` until it loses focus, and follow the user's own choices.
 */
function listen() {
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
  // The choice is no longer new: a later call must not scroll back to it.
  document.addEventListener('change', (event) => {
    if (!isInput(event.target)) return
    const element = event.target.closest<HTMLElement>('[data-sf-segmented]')
    if (element) showCurrent(element)
  })
}

/** Each row's current choice when it was last looked at. */
const shown = new WeakMap<HTMLElement, HTMLElement>()

/**
 * Watches the choices' widths. Not the fonts' `loadingdone` event: in WebKit, a row was still wrong
 * after it. An observer is called once the new widths are there, whatever changed them.
 */
let widths: ResizeObserver | undefined

/** Every choice: a short one can keep its width (the touch target) while the others change. */
function watch(element: HTMLElement) {
  widths ??= new ResizeObserver((entries) => {
    const changed = new Set(
      entries.map((entry) =>
        entry.target.closest<HTMLElement>('[data-sf-segmented]'),
      ),
    )
    for (const each of changed) if (each) showAgain(each)
  })
  for (const item of element.querySelectorAll('.sf-segmented__item'))
    widths.observe(item)
}

/** Where each row was left then; none for a row that was scrolled before the first time. */
const left = new WeakMap<HTMLElement, number>()

/**
 * Scrolls a row to its current choice, and never the page, when that choice is new: the first time,
 * or once another one became current. Otherwise it stays where the user scrolled it. So does a row
 * that shows its current choice whole, or that was scrolled before the first time.
 */
function showCurrent(element: HTMLElement) {
  const row = element.querySelector<HTMLElement>('.sf-segmented__row')
  const current = row?.querySelector<HTMLElement>(CURRENT)
  if (!row || !current) return
  const last = shown.get(element)
  if (last === current) return
  shown.set(element, current)
  if (!last && row.scrollLeft !== 0) return
  bringIntoView(element, row, current)
  watch(element)
}

/** Once the widths changed: shows the current choice again, unless the row was scrolled since. */
function showAgain(element: HTMLElement) {
  const row = element.querySelector<HTMLElement>('.sf-segmented__row')
  const current = row?.querySelector<HTMLElement>(CURRENT)
  const position = left.get(element)
  if (!row || !current || position === undefined) return
  // Not while it is hidden: then it has no widths.
  if (shown.get(element) !== current || row.clientWidth === 0) return
  // A row that became shorter than its position was moved to its end by the browser. Negative in
  // right-to-left rows; a pixel of room for rounding.
  const end = row.scrollWidth - row.clientWidth
  const unmoved = Math.min(Math.abs(position), end)
  if (Math.abs(Math.abs(row.scrollLeft) - unmoved) > 1) return
  bringIntoView(element, row, current)
}

function bringIntoView(
  element: HTMLElement,
  row: HTMLElement,
  current: HTMLElement,
) {
  const outer = row.getBoundingClientRect()
  const inner = current.getBoundingClientRect()
  // Half a pixel of room: positions can be fractional.
  if (inner.left < outer.left - 0.5 || inner.right > outer.right + 0.5)
    // A difference, not a position: it is right in right-to-left rows too.
    row.scrollBy({
      left: (inner.left + inner.right - outer.left - outer.right) / 2,
      behavior: 'instant',
    })
  left.set(element, row.scrollLeft)
}

/**
 * Shows a row's current choice, and keeps the focus ring after arrow keys. Call it again after the
 * current choice changed from outside, such as by a router; otherwise another call does nothing.
 */
export function enhanceSegmented(element: HTMLElement): void {
  listen()
  showCurrent(element)
}

/** `enhanceSegmented` for every `[data-sf-segmented]` under `root`. Safe to call again. */
export function initSegmented(root: ParentNode = document): void {
  for (const element of root.querySelectorAll<HTMLElement>(
    '[data-sf-segmented]',
  ))
    enhanceSegmented(element)
}
