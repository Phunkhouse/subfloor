/**
 * Select is a native `<select>`: choosing, the keyboard and forms are the browser's. For options
 * with a picture (R-191, R-192), the closed box holds a `<selectedcontent>`, into which the browser
 * copies the chosen option. Two gaps remain, both for markup that a script renders:
 *
 * - Whether the browser draws pictures in a select at all; one that does not may also drop them from
 *   the page's HTML, so an adapter must not expect them there.
 * - An option is copied when it is chosen, not when its words or picture change later.
 *
 * A browser may instead copy every option and show the chosen one, as the HTML standard does for
 * `<select multiple>` and WebKit tries for every select (Playwright's WebKit since 1.66). It keeps
 * track of those copies, so they are updated in place, never replaced.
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
  const copies = shown.querySelectorAll<HTMLOptionElement>(':scope > option')
  if (copies.length === 0) {
    copyInto(shown, select.selectedOptions[0])
    return
  }
  // The browser is still to add or remove copies: they do not match the options one to one.
  if (copies.length !== select.options.length) return
  copies.forEach((copy, index) => copyInto(copy, select.options[index]))
}

function copyInto(target: Element, option: HTMLOptionElement | undefined) {
  if (target.innerHTML === (option?.innerHTML ?? '')) return
  target.replaceChildren(
    ...[...(option?.childNodes ?? [])].map((node) => node.cloneNode(true)),
  )
}
