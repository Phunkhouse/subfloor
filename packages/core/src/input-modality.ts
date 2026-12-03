/**
 * The last kind of input on the page, as `data-sf-input` on `<html>`: `pointer` or `keyboard`
 * (R-98, SUB-50).
 *
 * The gap: `:focus-visible` is meant to show a ring only for keyboard users, but iOS Safari (and
 * WebKit) also count a focus moved by script after a tap as visible: a dialog's first control on
 * opening, the opener on closing, a snackbar's close button. The kit's rings, and a project's,
 * follow this attribute instead, so they show after a key and not after a press.
 *
 * Only navigation keys count, without Ctrl or Cmd, and not keys that edit text in a field, so
 * typing never switches it. Alt (Option) is allowed: Safari reaches buttons with Option+Tab. The iPhone's Go key is Enter, so it counts (as in Chromium).
 */

export type InputKind = 'pointer' | 'keyboard'

const NAVIGATION = new Set([
  'Tab',
  'Escape',
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
])

/** Keys that move the caret or type in a text field: not navigation there. */
const EDITING = new Set([
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
])

const TEXT_INPUTS = new Set([
  'text',
  'search',
  'email',
  'url',
  'tel',
  'password',
  'number',
  'date',
  'time',
  'datetime-local',
  'month',
  'week',
])

/** Whether the element takes typed text. */
function takesText(element: EventTarget | null): boolean {
  if (!(element instanceof HTMLElement)) return false
  if (element.isContentEditable || element instanceof HTMLTextAreaElement)
    return true
  return element instanceof HTMLInputElement && TEXT_INPUTS.has(element.type)
}

function countsAsKeyboard(event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey) return false
  if (!NAVIGATION.has(event.key)) return false
  return !(EDITING.has(event.key) && takesText(event.target))
}

let tracking = false

function set(kind: InputKind) {
  const root = document.documentElement
  if (root.dataset.sfInput !== kind) root.dataset.sfInput = kind
}

/**
 * Starts keeping the last kind of input on `<html>` (`data-sf-input`). Dialogs, popovers, menus
 * and the snackbar start it; call it on a page whose own script moves focus. Safe to call again.
 */
export function trackInput(): void {
  if (tracking || typeof document === 'undefined') return
  tracking = true
  // Capture, so a press or key the page stops still counts.
  document.addEventListener('pointerdown', () => set('pointer'), true)
  document.addEventListener(
    'keydown',
    (event) => {
      if (countsAsKeyboard(event)) set('keyboard')
    },
    true,
  )
}

/** The last kind of input, or null before the first one. */
export function lastInput(): InputKind | null {
  const kind = document.documentElement.dataset.sfInput
  return kind === 'pointer' || kind === 'keyboard' ? kind : null
}
