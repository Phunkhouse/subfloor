import { keepArrowFocus } from './arrow-focus'

// Chips in one row are a ScrollRow too (R-145). Here as well, so an ejected copy of the choice
// components, whose adapters import from this module, has them.
export { enhanceScrollRow, initScrollRows } from './scroll-row'

/**
 * Checkboxes, radio buttons and switches (`.sf-choice__input`) are native inputs: the keyboard,
 * forms, reset and `required` are the browser's. This fills two gaps (docs/SPEC.md):
 *
 * - A checkbox can be partly ticked only by script: HTML has no attribute for it (R-55).
 * - WebKit loses the focus ring of a radio button that an arrow key focused (R-57).
 */

/** Set once: from then on the state is the user's or the project's, as with `checked` in HTML. */
const known = new WeakSet<HTMLInputElement>()

/**
 * Makes a checkbox partly ticked, or not. It does not change whether the box is ticked, which is
 * what a form sends. A press by the user ends it, as the browser does.
 */
export function setIndeterminate(
  checkbox: HTMLInputElement,
  indeterminate: boolean,
): void {
  known.add(checkbox)
  checkbox.indeterminate = indeterminate
}

/**
 * Makes every checkbox with `data-sf-indeterminate` under `root` partly ticked at first, and keeps
 * the focus ring of radio buttons after arrow keys. Safe to call again.
 */
export function initChoices(root: ParentNode = document): void {
  keepArrowFocus()
  for (const checkbox of root.querySelectorAll<HTMLInputElement>(
    'input[type="checkbox"][data-sf-indeterminate]',
  ))
    if (!known.has(checkbox)) setIndeterminate(checkbox, true)
}
