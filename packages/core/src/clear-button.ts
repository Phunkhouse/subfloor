/**
 * The clear button of a search field (`.sf-field__clear`). Only some browsers have one of their
 * own, and each draws its own (R-60). CSS shows this one while there is text to clear.
 *
 * Until this script runs, the button would do nothing: `data-sf-clear` on the root element, set
 * here, shows it and hides the browser's. It is not on the fields themselves, as React would find
 * an attribute it did not render there if this ran before it hydrates.
 */

let listening = false

function onClick(event: Event) {
  if (event.defaultPrevented || !(event.target instanceof Element)) return
  const input = event.target
    .closest('.sf-field__clear')
    ?.parentElement?.querySelector('input')
  if (!input || input.disabled || input.readOnly) return
  // Done: the script of an ejected copy listens for the same press (R-205).
  event.preventDefault()
  // The browser's own setter. React replaces the one on the input to remember its value, and would
  // then take the event below for no change, and put the old text back.
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set?.call(input, '')
  // Both: a script may listen for either. React reports the two as one change.
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
  input.focus()
}

/**
 * Makes the clear buttons of search fields work, also of those added later. Safe to call again,
 * and needed again after a page swap that replaces the root element's attributes.
 */
export function initClearButtons(): void {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.sfClear = ''
  if (listening) return
  listening = true
  document.addEventListener('click', onClick)
}
