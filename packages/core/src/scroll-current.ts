/**
 * Starts a sideways-scrolling row at its current item, and keeps it there when the widths change
 * (decision D-25). Shared by Segmented (R-39, R-48) and ScrollRow (R-107), so a fix reaches both.
 *
 * - A row too long for its place should start at its current item. CSS does that
 *   (`scroll-initial-target`) only in Chromium so far. `scrollIntoView` is no help, as it can scroll
 *   the page as well as the row.
 * - A web font that arrives after that changes the widths, and the current item can end up cut off.
 *   Only `scroll-initial-target` follows that by itself.
 */

export interface CurrentRow {
  /** What scrolls. */
  row: HTMLElement
  /** Its current item now, if any. */
  current(): HTMLElement | null
  /** Every item: a short one can keep its width (the touch target) while the others change. */
  items(): Iterable<Element>
}

/** Each row's description, by the row. */
const rows = new WeakMap<HTMLElement, CurrentRow>()
/** Each row's current item when it was last looked at. */
const shown = new WeakMap<HTMLElement, HTMLElement>()
/** Where each row was left then; none for a row that was scrolled before the first time. */
const left = new WeakMap<HTMLElement, number>()
/** The row of each watched item. */
const owners = new WeakMap<Element, HTMLElement>()

/**
 * Watches the items' widths. Not the fonts' `loadingdone` event: in WebKit, a row was still wrong
 * after it. An observer is called once the new widths are there, whatever changed them.
 */
let widths: ResizeObserver | undefined

function watch(target: CurrentRow) {
  widths ??= new ResizeObserver((entries) => {
    const changed = new Set(entries.map((entry) => owners.get(entry.target)))
    for (const row of changed) if (row) showAgain(row)
  })
  for (const item of target.items()) {
    owners.set(item, target.row)
    widths.observe(item)
  }
}

/**
 * Scrolls a row to its current item, and never the page, when that item is new: the first time, or
 * once another one became current. Otherwise it stays where the user scrolled it. So does a row that
 * shows its current item whole, or that was scrolled before the first time.
 */
export function showCurrent(target: CurrentRow): void {
  const { row } = target
  rows.set(row, target)
  // Every time: items may have come since, and their widths count too. Observing again is free.
  watch(target)
  const current = target.current()
  if (!current) return
  const last = shown.get(row)
  if (last === current) return
  shown.set(row, current)
  if (!last && row.scrollLeft !== 0) return
  bringIntoView(row, current)
}

/** Once the widths changed: shows the current item again, unless the row was scrolled since. */
function showAgain(row: HTMLElement) {
  const current = rows.get(row)?.current()
  const position = left.get(row)
  if (!current || position === undefined) return
  // Not while it is hidden: then it has no widths.
  if (shown.get(row) !== current || row.clientWidth === 0) return
  // A row that became shorter than its position was moved to its end by the browser. Negative in
  // right-to-left rows; a pixel of room for rounding.
  const end = row.scrollWidth - row.clientWidth
  const unmoved = Math.min(Math.abs(position), end)
  if (Math.abs(Math.abs(row.scrollLeft) - unmoved) > 1) return
  bringIntoView(row, current)
}

function bringIntoView(row: HTMLElement, current: HTMLElement) {
  const outer = row.getBoundingClientRect()
  const inner = current.getBoundingClientRect()
  // Half a pixel of room: positions can be fractional.
  if (inner.left < outer.left - 0.5 || inner.right > outer.right + 0.5)
    // A difference, not a position: it is right in right-to-left rows too.
    row.scrollBy({
      left: (inner.left + inner.right - outer.left - outer.right) / 2,
      behavior: 'instant',
    })
  left.set(row, row.scrollLeft)
}

/**
 * The row's direction as `data-dir`, for the fade's side: CSS cannot rely on `:dir()` after
 * Next.js's build, which turns it into a list of languages (SUB-38).
 */
export function markDirection(row: HTMLElement): void {
  row.dataset.dir = getComputedStyle(row).direction === 'rtl' ? 'rtl' : 'ltr'
}
