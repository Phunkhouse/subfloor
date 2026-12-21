import { trackInput } from './input-modality'
import { transitionsDone } from './transitions'

/**
 * Snackbar: a short floating message (`.sf-snackbar[data-sf-snackbar]`) that takes no space in the layout.
 * The platform gives the top layer (`popover="manual"`) and live regions; this adds what it does
 * not (requirements in docs/SPEC.md, after Systerna's Snackbar):
 *
 * - its place: inside the topmost open modal dialog, because outside it the dialog makes the snackbar
 *   inert even though it is drawn on top (checked in Chromium, WebKit and Firefox), and back out
 *   when that dialog closes (R-22, R-23);
 * - the announcement: `role="status"` (or `alert` for a problem). The visible words are there from
 *   the first frame (so the snackbar appears at its final size) but hidden from screen readers; a
 *   visually hidden copy inside the live region gets them just after, so screen readers that ignore
 *   a region inserted with its text still read them, and follows words changed in place. Focus
 *   never moves to it (R-24);
 * - time to read: `done` and `info` close after a timeout, paused while the pointer is over it or
 *   focus is in it; a `problem` stays, and so does one with `timeout: Infinity` (R-25);
 * - closing: the × button, Escape while focus is in it (not the dialog around it), focus back to
 *   where it came from, and one `sf:snackbar-close` with the reason (R-26); an action with
 *   `then: 'close'` closes it too, and with `then: 'stay'` it goes and leaves focus on the ×;
 * - an action that can be disabled while its work runs: `aria-disabled`, because `disabled` would
 *   drop the focus it has to the page; its presses are ignored here meanwhile (R-101);
 * - its words while it fades: a copy, so a framework that removes them on `sf:snackbar-close` or on
 *   unmount does not leave an empty box to fade (R-200);
 * - one at a time: a new snackbar replaces the current one, also one that still fades (R-27).
 */

export type SnackbarTone = 'done' | 'info' | 'problem'
/** `action`: its action was pressed with `then: 'close'`. */
export type SnackbarCloseReason =
  'timeout' | 'button' | 'escape' | 'replaced' | 'api' | 'action'

export interface SnackbarCloseDetail {
  reason: SnackbarCloseReason
}

declare global {
  interface HTMLElementEventMap {
    'sf:snackbar-close': CustomEvent<SnackbarCloseDetail>
  }
}

export interface SnackbarAction {
  label: string
  onClick: () => void
  /**
   * After `onClick`: `stay` removes the action and keeps the snackbar, with focus on its close
   * button (an undo that says what it did); `close` closes it, and focus goes back. Without it, the
   * action stays and the snackbar too.
   */
  then?: 'stay' | 'close'
  /**
   * Shown but not pressable, such as while its work runs (R-101). It keeps focus (`aria-disabled`,
   * not `disabled`); a press runs neither `onClick` nor `then`. Change it with `setActionDisabled`.
   */
  disabled?: boolean
}

export interface SnackbarOptions {
  /** `done` (default), `info` or `problem`. */
  tone?: SnackbarTone
  /**
   * Milliseconds before a `done` or `info` snackbar closes itself. Default 6000. `Infinity` (or `0`)
   * keeps it until it is closed, for users who need time.
   */
  timeout?: number
  /** One text button beside the message, such as Undo. */
  action?: SnackbarAction
  /** Accessible name of the close button. Default "Dismiss". */
  closeLabel?: string
}

export interface SnackbarController {
  readonly element: HTMLElement
  /**
   * Where the message goes (the React adapter renders into it). Off the page once the snackbar starts
   * to close: a copy of it fades out.
   */
  readonly message: HTMLElement
  /** Closes it, if still open. */
  close(reason?: SnackbarCloseReason): Promise<void>
  /** Disables or enables its action, keeping focus where it is (R-101). */
  setActionDisabled(disabled: boolean): void
}

export const SNACKBAR_TIMEOUT = 6000
/** The words arrive this long after the snackbar (shorter than its fade). */
const ANNOUNCE_DELAY = 100

let current: SnackbarController | null = null
let listening = false

/** Every snackbar that is shown: the place follows the open modal dialogs. */
const shown = new Set<HTMLElement>()

/** The topmost open modal dialog, or the body. A dialog already closing does not count: the
 * snackbar leaves it when it starts to close, not after, so it never vanishes with it. */
function host(): HTMLElement {
  const modals = [
    ...document.querySelectorAll<HTMLDialogElement>('dialog'),
  ].filter(
    (dialog) => dialog.matches(':modal') && dialog.dataset.state !== 'closing',
  )
  return modals.at(-1) ?? document.body
}

/** Puts a shown snackbar where it can be used, and keeps it in the top layer. */
function place(element: HTMLElement) {
  const target = host()
  if (element.parentElement !== target) target.append(element)
  if (supportsPopover() && !element.matches(':popover-open')) {
    try {
      element.showPopover()
    } catch {
      // Not connected any more: nothing to show.
    }
  }
}

function supportsPopover(): boolean {
  return (
    typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype
  )
}

/** Dialogs open and close: move the snackbars after them (once their state has settled). */
function listen() {
  if (listening || typeof document === 'undefined') return
  listening = true
  const replace = () =>
    queueMicrotask(() => {
      for (const element of shown) place(element)
    })
  // `sf:open-change` and `close` do not bubble; capture sees them on the way down. `sf:open-change`
  // covers the kit's dialogs (also as they start to close), `close` and `toggle` dialogs opened
  // or closed by plain `showModal()` / `close()`. `place` is idempotent, so repeats are cheap.
  document.addEventListener('sf:open-change', replace, true)
  document.addEventListener('close', replace, true)
  document.addEventListener('toggle', replace, true)
}

const CLOSE_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2"></path></svg>'

/** The snackbar markup, as the adapters render it. */
export function snackbarElement(options: SnackbarOptions = {}): HTMLElement {
  const element = document.createElement('div')
  element.className = 'sf-snackbar'
  element.dataset.sfSnackbar = ''
  element.dataset.tone = options.tone ?? 'done'
  const message = document.createElement('span')
  message.className = 'sf-snackbar__message'
  element.append(message)
  if (options.action) {
    const action = document.createElement('button')
    action.type = 'button'
    action.className = 'sf-snackbar__action'
    action.textContent = options.action.label
    if (options.action.disabled) action.setAttribute('aria-disabled', 'true')
    element.append(action)
  }
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'sf-snackbar__close'
  close.setAttribute('aria-label', options.closeLabel ?? 'Dismiss')
  close.innerHTML = CLOSE_ICON
  element.append(close)
  return element
}

/**
 * Shows an existing snackbar element (rendered by a server, an adapter or `snackbarElement`) and adds
 * the behaviour. The current snackbar, if any, is closed as `replaced`.
 */
export function createSnackbar(
  element: HTMLElement,
  options: SnackbarOptions = {},
): SnackbarController {
  listen()
  // Its close button can take focus by script (`then: 'stay'`): rings follow the last input (R-98).
  trackInput()
  const tone: SnackbarTone =
    options.tone ?? (element.dataset.tone as SnackbarTone | undefined) ?? 'done'
  element.dataset.tone = tone
  const timeout =
    options.timeout ?? Number(element.dataset.timeout || SNACKBAR_TIMEOUT)
  const message =
    element.querySelector<HTMLElement>('.sf-snackbar__message') ?? element
  const closeButton = element.querySelector<HTMLElement>('.sf-snackbar__close')
  const actionButton = element.querySelector<HTMLElement>(
    '.sf-snackbar__action',
  )
  const lasts = tone === 'problem'
  // Stays until closed: a problem, or no time to count down (`Infinity`, `0` or less), for users who
  // need as long as they like (WCAG 2.2.1, SUB-43). `setTimeout` takes `Infinity` for 0.
  const stays = lasts || !(timeout > 0 && Number.isFinite(timeout))
  const abort = new AbortController()
  const on = { signal: abort.signal }
  let timer = 0
  let announce = 0
  // Time left before it closes itself: a pause keeps it, so a hover does not start it over.
  let remaining = timeout
  let startedAt = 0
  let hovered = false
  let focused = false
  let cameFrom: HTMLElement | null = null
  let closed = false

  if (current && current.element !== element) void current.close('replaced')
  // One still fading leaves too: closed just before, or unmounted for a new `key` (R-27).
  for (const other of shown)
    if (other !== element && other.dataset.state === 'closing') {
      shown.delete(other)
      other.remove()
    }

  // A problem interrupts (alert); the others wait for a pause (status).
  element.setAttribute('role', lasts ? 'alert' : 'status')
  if (!lasts) {
    // Seen at once, heard once: the visible words stay put (no growing box), the copy is announced.
    message.setAttribute('aria-hidden', 'true')
    const copy = document.createElement('span')
    copy.className = 'sf-snackbar__announce'
    element.append(copy)
    announce = window.setTimeout(() => {
      announce = 0
      copy.textContent = message.textContent
    }, ANNOUNCE_DELAY)
    // Words changed in place (an undo that says what it did): the copy follows, so they are heard
    // once more. Before the first announcement, that one reads the latest words (SUB-44).
    const follow = new MutationObserver(() => {
      if (announce || copy.textContent === message.textContent) return
      copy.textContent = message.textContent
    })
    follow.observe(message, {
      childList: true,
      characterData: true,
      subtree: true,
    })
    abort.signal.addEventListener('abort', () => follow.disconnect())
  }
  // Shown by the script: the close button (hidden without it) and the top layer.
  if (closeButton) closeButton.hidden = false
  if (supportsPopover()) element.setAttribute('popover', 'manual')
  element.dataset.state = 'open'
  shown.add(element)
  place(element)

  const restart = () => {
    if (timer) {
      // Running until now: keep what is left.
      window.clearTimeout(timer)
      timer = 0
      remaining -= Date.now() - startedAt
    }
    if (stays || hovered || focused || closed) return
    startedAt = Date.now()
    timer = window.setTimeout(
      () => void controller.close('timeout'),
      Math.max(remaining, 0),
    )
  }

  element.addEventListener(
    'pointerenter',
    () => {
      hovered = true
      restart()
    },
    on,
  )
  element.addEventListener(
    'pointerleave',
    () => {
      hovered = false
      restart()
    },
    on,
  )
  element.addEventListener(
    'focusin',
    (event) => {
      const from = event.relatedTarget
      if (from instanceof HTMLElement && !element.contains(from))
        cameFrom = from
      focused = true
      restart()
    },
    on,
  )
  element.addEventListener(
    'focusout',
    (event) => {
      if (element.contains(event.relatedTarget as Node | null)) return
      focused = false
      restart()
    },
    on,
  )
  element.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return
      // Escape closes the snackbar, not the dialog it sits in.
      event.preventDefault()
      event.stopPropagation()
      void controller.close('escape')
    },
    on,
  )
  closeButton?.addEventListener(
    'click',
    () => void controller.close('button'),
    on,
  )
  if (options.action && actionButton)
    actionButton.addEventListener(
      'click',
      () => {
        if (actionButton.getAttribute('aria-disabled') === 'true') return
        options.action?.onClick()
        const then = options.action?.then
        if (then === 'close') void controller.close('action')
        else if (then === 'stay') {
          // Its work is done, so it goes. Focus stays in the snackbar, on a real control: the
          // message itself is hidden from screen readers for `done` and `info` (R-24, R-26).
          const hadFocus = actionButton.contains(document.activeElement)
          actionButton.remove()
          if (hadFocus || document.activeElement === document.body)
            closeButton?.focus()
        }
      },
      on,
    )

  const setActionDisabled = (disabled: boolean) => {
    if (disabled) actionButton?.setAttribute('aria-disabled', 'true')
    else actionButton?.removeAttribute('aria-disabled')
  }
  if (options.action?.disabled) setActionDisabled(true)

  const controller: SnackbarController = {
    element,
    message,
    setActionDisabled,
    async close(reason = 'api') {
      if (closed) return
      closed = true
      window.clearTimeout(timer)
      window.clearTimeout(announce)
      abort.abort()
      if (current === controller) current = null
      const hadFocus = element.contains(document.activeElement)
      element.dataset.state = 'closing'
      // Before anyone hears of it, and before React removes the words it rendered: they are taken
      // from a node off the page, while a copy keeps the box's words and size (R-200). `inert`, so
      // the copy is not announced again (a problem's message is in the alert) and takes no focus.
      if (reason !== 'replaced' && message !== element) {
        const copy = message.cloneNode(true) as HTMLElement
        copy.setAttribute('inert', '')
        message.replaceWith(copy)
      }
      element.dispatchEvent(
        new CustomEvent('sf:snackbar-close', { detail: { reason } }),
      )
      if (hadFocus && cameFrom?.isConnected) cameFrom.focus()
      // A replaced snackbar leaves at once: two must not overlap at the same place (R-27).
      if (reason !== 'replaced') await transitionsDone(element)
      shown.delete(element)
      element.dataset.state = 'closed'
      if (supportsPopover() && element.matches(':popover-open'))
        element.hidePopover()
      element.remove()
    },
  }

  current = controller
  restart()
  return controller
}

/** Builds and shows a snackbar with `message` as its text. */
export function showSnackbar(
  message: string,
  options: SnackbarOptions = {},
): SnackbarController {
  const element = snackbarElement(options)
  const text = element.querySelector<HTMLElement>('.sf-snackbar__message')!
  text.textContent = message
  return createSnackbar(element, options)
}

/** Shows every server-rendered `[data-sf-snackbar]` under `root` that has no behaviour yet. */
export function initSnackbars(
  root: ParentNode = document,
): SnackbarController[] {
  return [
    ...root.querySelectorAll<HTMLElement>(
      '[data-sf-snackbar]:not([data-state])',
    ),
  ].map((element) => createSnackbar(element))
}
