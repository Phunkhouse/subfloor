/**
 * Select is a native `<select>`: choosing, the keyboard and forms are the browser's. For options
 * with a picture (R-191, R-192), the closed box holds a `<selectedcontent>`, into which the browser
 * copies the chosen option. Two gaps remain, both for markup that a script renders:
 *
 * - Whether the browser draws pictures in a select at all; one that does not may also drop them from
 *   the page's HTML, so an adapter must not expect them there.
 * - Chromium copies an option when it is chosen, not when its words or picture change later.
 */

/** Whether this browser can draw a select's options and closed box with more than words. */
export function canStyleSelect(): boolean {
  return (
    typeof CSS !== 'undefined' &&
    !!CSS.supports?.('appearance', 'base-select') &&
    'HTMLSelectedContentElement' in globalThis
  )
}

/** Shows the chosen option in the closed box as it is now. Call it after changing an option. */
export function syncSelect(select: HTMLSelectElement): void {
  const shown = select.querySelector('selectedcontent')
  if (!shown) return
  const option = select.selectedOptions[0]
  if (shown.innerHTML === (option?.innerHTML ?? '')) return
  shown.replaceChildren(
    ...[...(option?.childNodes ?? [])].map((node) => node.cloneNode(true)),
  )
}
