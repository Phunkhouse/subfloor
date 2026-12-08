/**
 * Which element opened an overlay, for giving focus back to it (R-07, R-18, R-137).
 *
 * Safari does not focus a button when it is clicked, so "the focused element" at opening time is
 * the body. The last pressed button, link or focusable element stands in for it. When the button
 * has a focusable ancestor, such as a scroll row with `tabindex="-1"` (R-108), Safari focuses that
 * ancestor instead, so the pressed element inside it wins too. Shared by the dialog and the popover.
 */

import { lastInput, trackInput } from './input-modality'

let lastPressed: HTMLElement | null = null
let listening = false

/** Starts tracking presses (once per page). */
export function trackPresses(): void {
  // The same overlays move focus by script, so their rings follow the last input (R-98).
  trackInput()
  if (listening || typeof document === 'undefined') return
  listening = true
  document.addEventListener(
    'pointerdown',
    (event) => {
      const target = event.target instanceof Element ? event.target : null
      lastPressed =
        target?.closest<HTMLElement>('button, a[href], [tabindex]') ?? null
    },
    true,
  )
}

/**
 * The focused element, or the last pressed one when the focus is on the body or on an ancestor of
 * it (Safari). Only after a press: once the keyboard was used, the focused element is the opener.
 */
export function currentOpener(): HTMLElement | null {
  const focused = document.activeElement
  if (!(focused instanceof HTMLElement) || focused === document.body)
    return lastPressed
  if (
    lastPressed &&
    lastPressed !== focused &&
    focused.contains(lastPressed) &&
    lastInput() === 'pointer'
  )
    return lastPressed
  return focused
}
