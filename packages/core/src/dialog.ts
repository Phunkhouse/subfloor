import { makeKeyboardRoom } from './keyboard-room'
import { trackModals } from './modal-order'
import { currentOpener, trackPresses } from './opener'
import { lockScroll } from './scroll-lock'
import { trackSheetSwipe } from './sheet-swipe'
import { transitionsDone } from './transitions'

/**
 * Behaviour for a native modal `<dialog>`: Modal, Sidepanel and Sheet are this one dialog in
 * different placements (`data-placement`).
 *
 * The platform already gives the focus trap, the inert background, Escape and the top layer. This
 * adds what it does not (requirements in docs/SPEC.md):
 *
 * - the page scroll lock (R-01, R-02);
 * - a backdrop click that closes only when the press also started on the backdrop (R-03);
 * - one `sf:open-change` event per change, with the reason, and state that stays in step when the
 *   browser closes the dialog itself (R-04);
 * - `data-state="open|closing|closed"`, waiting for the closing transition before the dialog
 *   leaves the top layer (R-06);
 * - focus back on the opener, also in Safari, where a clicked button does not take focus (R-07),
 *   unless a listener of `sf:closed` cancels it to put focus elsewhere (R-85), also in WebKit
 *   while the page is still loading a stylesheet (R-218);
 * - a sheet closes when swiped down by touch, unless it has `data-swipe="off"` (R-49);
 * - `data-dismiss="off"` (while work runs) keeps the user from closing it: Escape, the backdrop,
 *   the close button, `command="close"` buttons, a dialog form and a swipe do nothing, and a
 *   dialog the browser closes anyway is opened again; `close()` still closes it (R-81);
 * - focus starts on a `[data-autofocus]` element. React's `autoFocus` fails on content React adds
 *   as the dialog opens: it focuses it while the dialog is still closed (R-83);
 * - `data-inline-at="<media query>"`: where it matches, a sidepanel opens beside the page's content
 *   rather than over it, a non-modal dialog (`show()`) with no scroll lock or inert page; Escape
 *   and focus, which the platform leaves to a modal one, come from here. It switches form when
 *   the window crosses the query while open (R-90 to R-93);
 * - a modal one makes room for a phone's keyboard, which would cover its fields (R-215);
 * - opened again, it starts at the top, where browsers keep the old scroll position (R-216).
 *
 * Without JavaScript the same markup still works where the platform allows (R-10): `command` /
 * `commandfor` buttons open it, `<form method="dialog">` closes it, and CSS locks the page.
 */

/**
 * `navigate`: a link in a mobile nav was followed (R-11). `swipe`: a sheet was swiped down (R-49).
 */
export type DialogCloseReason =
  'escape' | 'backdrop' | 'button' | 'api' | 'navigate' | 'swipe'
export type DialogState = 'open' | 'closing' | 'closed'

/** The detail of `sf:open-change`. `R` is the close reason of the component (dialog by default). */
export interface OpenChangeDetail<R extends string = DialogCloseReason> {
  open: boolean
  /** Why it closed; only when `open` is false. */
  reason?: R
}

/**
 * The detail of `sf:closed`, sent once the dialog has left the page (no longer modal, the page no
 * longer inert) and before focus goes back to the opener, also when it is destroyed while open
 * (reason `api`, R-97). Cancel the event to put focus elsewhere.
 */
export interface ClosedDetail {
  reason: DialogCloseReason
  /** Where focus would go back to; null if there is none, or it has left the page. */
  opener: HTMLElement | null
  /**
   * Whether focus goes back now. False when focus is somewhere the user or the page chose: a
   * sidepanel beside the page that focus had already left (R-92), or a dialog removed while open
   * after the page put focus elsewhere (R-97). Then nothing should take focus.
   */
  restoresFocus: boolean
}

declare global {
  interface HTMLElementEventMap {
    'sf:closed': CustomEvent<ClosedDetail>
    // Typed with the dialog's reasons; a popover's carry `PopoverCloseReason`
    // (`OpenChangeDetail<PopoverCloseReason>`). Widening this would break narrowly typed listeners.
    'sf:open-change': CustomEvent<OpenChangeDetail>
  }
}

export interface DialogController {
  readonly element: HTMLDialogElement
  readonly state: DialogState
  /** Opens the dialog. `opener` gets focus back on close; by default the focused or last pressed element. */
  open(opener?: HTMLElement | null): void
  /** Starts closing; resolves once the dialog has left the page. Does nothing unless open. */
  close(reason?: DialogCloseReason): Promise<void>
  /** Removes the behaviour, closing the dialog at once and releasing the page if needed. */
  destroy(): void
}

/** The parts of the Invoker Commands API this file uses (not in every TypeScript DOM lib yet). */
interface CommandLikeEvent extends Event {
  command: string
  source: Element | null
}

/** How a close ends; only other core modules (the mobile nav) ask for anything but the default. */
export interface CloseOptions {
  /** Give focus back to the opener. */
  returnFocus: boolean
  /** Asked when the dialog leaves the page: scroll the page back to where it was? */
  restoreScroll: () => boolean
}

const DEFAULT_CLOSE: CloseOptions = {
  returnFocus: true,
  restoreScroll: () => true,
}

const controllers = new WeakMap<HTMLDialogElement, DialogController>()
const closers = new WeakMap<
  DialogController,
  (reason: DialogCloseReason, options: CloseOptions) => Promise<void>
>()
const openers = new WeakMap<DialogController, () => HTMLElement | null>()
const live = new Set<DialogController>()

let documentListeners = false

function listenOnDocument() {
  if (documentListeners || typeof document === 'undefined') return
  documentListeners = true
  trackPresses()
  // Before any dialog opens: a snackbar goes into the one opened last (R-23).
  trackModals()
  // Browsers without Invoker Commands: the same `command` / `commandfor` buttons, run by script.
  if (!('command' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', (event) => {
      const button =
        event.target instanceof Element
          ? event.target.closest<HTMLButtonElement>('button[commandfor]')
          : null
      const id = button?.getAttribute('commandfor')
      const target = id ? document.getElementById(id) : null
      if (!button || !(target instanceof HTMLDialogElement)) return
      const controller = controllers.get(target)
      if (!controller) return
      const command = button.getAttribute('command')
      if (command === 'show-modal') controller.open(button)
      else if (
        (command === 'close' || command === 'request-close') &&
        dismissible(target)
      )
        void controller.close('button')
    })
  }
}

/** The controls a dialog can give focus to. */
const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/** Whether an element is in an open popover. `:popover-open` throws where popovers are missing. */
function inOpenPopover(element: Element): boolean {
  try {
    return element.closest(':popover-open') !== null
  } catch {
    return false
  }
}

/** Whether the user may close the dialog now (R-81): not while it has `data-dismiss="off"`. */
const dismissible = (dialog: HTMLElement) => dialog.dataset.dismiss !== 'off'

/** Whether a pointer event on the dialog landed on its backdrop rather than its box. */
function onBackdrop(dialog: HTMLDialogElement, event: MouseEvent): boolean {
  if (event.target !== dialog) return false
  const box = dialog.getBoundingClientRect()
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
}

/**
 * R-216: takes the contents back to the top as the dialog leaves the page. Not at the next opening:
 * WebKit puts the old position back some time after it, and focus may have scrolled to a field.
 */
function backToTop(dialog: HTMLDialogElement) {
  const body = dialog.querySelector(':scope > .sf-dialog__body')
  if (!body) return
  // The browser has closed it already: only what has a box can be scrolled. Nothing is drawn
  // before it is hidden again.
  const { display } = dialog.style
  if (!dialog.open) dialog.style.display = 'flex'
  // At once, also where the project scrolls smoothly.
  if (body.scrollTop !== 0) body.scrollTo({ top: 0, behavior: 'instant' })
  if (!dialog.open) dialog.style.display = display
}

/**
 * R-218: makes the page able to take focus right after a modal dialog has closed. The gap: while a
 * stylesheet is loading, WebKit's `focus()` does not bring styles up to date first, so it still sees
 * the page as inert and does nothing. Reading a style does bring them up to date, for the whole
 * page: closing marks the root's as old. So it also covers focus that a `sf:closed` listener moves.
 */
function endInertness() {
  void getComputedStyle(document.documentElement).visibility
}

/** Adds the behaviour to a `<dialog>`, or returns the controller it already has. */
export function createDialog(dialog: HTMLDialogElement): DialogController {
  const existing = controllers.get(dialog)
  if (existing) return existing
  listenOnDocument()

  const abort = new AbortController()
  const on = { signal: abort.signal }
  let state: DialogState = dialog.open ? 'open' : 'closed'
  let release: ReturnType<typeof lockScroll> | null = null
  let leaveKeyboard: (() => void) | null = null
  let closing: CloseOptions = DEFAULT_CLOSE
  let closedBecause: DialogCloseReason = 'api'
  let returnFocus: HTMLElement | null = null
  let pressedOnBackdrop = false
  let closeRun = 0
  // R-90: open beside the page (`inline`) or over it (`modal`); the query is read at each opening.
  let mode: 'modal' | 'inline' = 'modal'
  let media: MediaQueryList | null = null
  let besidePage: AbortController | null = null
  const swipe = trackSheetSwipe(dialog, {
    signal: abort.signal,
    canSwipe: () => state === 'open' && mode === 'modal' && dismissible(dialog),
    close: () => void controller.close('swipe'),
  })

  /** A close the user asked for: refused while closing is blocked (R-81). */
  const dismiss = (reason: DialogCloseReason) => {
    if (dismissible(dialog)) void controller.close(reason)
  }
  // The close button says when it does nothing: `aria-disabled`, not `disabled`, which would drop
  // its focus (R-82).
  const markCloseButtons = () => {
    for (const button of dialog.querySelectorAll('.sf-dialog__close')) {
      if (dismissible(dialog)) button.removeAttribute('aria-disabled')
      else button.setAttribute('aria-disabled', 'true')
    }
  }
  const watchDismiss = new MutationObserver(markCloseButtons)
  watchDismiss.observe(dialog, { attributeFilter: ['data-dismiss'] })
  abort.signal.addEventListener('abort', () => watchDismiss.disconnect())
  markCloseButtons()

  /** Focus on `[data-autofocus]`, after `showModal()` has run its own focusing (R-83). */
  const autofocus = () => {
    const target = dialog.querySelector<HTMLElement>('[data-autofocus]')
    if (target && dialog.contains(target)) target.focus()
  }

  /** R-92: an inline sidepanel takes focus as a modal one does: its first control, if nothing else. */
  const focusIn = () => {
    autofocus()
    if (dialog.contains(document.activeElement)) return
    dialog.querySelector<HTMLElement>(FOCUSABLE)?.focus()
  }

  /** Where the query asks for the form beside the page. An invalid one never matches. */
  const wantsInline = () => {
    const query = dialog.dataset.inlineAt
    if (!query || typeof matchMedia !== 'function') return false
    return matchMedia(query).matches
  }

  /**
   * R-92: beside the page, the user can move on to another item of the list while it stays open.
   * "Back" is then the last control they used outside it, not the one that first opened it.
   */
  const followPage = () => {
    besidePage?.abort()
    besidePage = new AbortController()
    const note = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null
      const control = target?.closest<HTMLElement>(
        'button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])',
      )
      if (control && !dialog.contains(control)) returnFocus = control
    }
    const options = { capture: true, signal: besidePage.signal }
    document.addEventListener('pointerdown', note, options)
    document.addEventListener('focusin', note, options)
  }
  abort.signal.addEventListener('abort', () => besidePage?.abort())

  /** Shows the dialog in a form: beside the page, or modal with the page locked (R-90). */
  const showAs = (next: 'modal' | 'inline') => {
    mode = next
    dialog.dataset.mode = next
    leaveKeyboard?.()
    leaveKeyboard = null
    if (next === 'inline') {
      dialog.show()
      followPage()
    } else {
      besidePage?.abort()
      besidePage = null
      release = lockScroll()
      dialog.showModal()
      leaveKeyboard = makeKeyboardRoom(dialog)
    }
  }

  /** R-93: the window crossed the query while open; move to the other form and stay open. */
  const switchForm = () => {
    if (state !== 'open') return
    const next = wantsInline() ? 'inline' : 'modal'
    if (next === mode) return
    const focused = document.activeElement
    const inside = focused instanceof HTMLElement && dialog.contains(focused)
    swipe.release()
    // Out of the modal form: the page is released at the offset it was pinned at, so it does not
    // move (R-93).
    release?.({ restore: true })
    release = null
    // The browser's own focus restoring in `close()` is not the user's choice (R-92).
    besidePage?.abort()
    besidePage = null
    const back = returnFocus
    dialog.close()
    returnFocus = back
    showAs(next)
    if (inside && focused.isConnected) focused.focus({ preventScroll: true })
    else if (next === 'modal') focusIn()
  }

  /** Follows the query while open; stops when closed. */
  const watchQuery = () => {
    media?.removeEventListener('change', switchForm)
    media = null
    const query = dialog.dataset.inlineAt
    if (!query || typeof matchMedia !== 'function' || state === 'closed') return
    media = matchMedia(query)
    media.addEventListener('change', switchForm)
  }
  abort.signal.addEventListener('abort', () =>
    media?.removeEventListener('change', switchForm),
  )

  const setState = (next: DialogState) => {
    state = next
    dialog.dataset.state = next
  }
  const emit = (detail: OpenChangeDetail) =>
    dialog.dispatchEvent(new CustomEvent('sf:open-change', { detail }))

  /**
   * The dialog leaves the page: release the page, send `sf:closed`, then give focus back.
   * `removed`: it is being destroyed while open or closing (R-97).
   */
  const finish = (removed = false) => {
    const { returnFocus: focusBack, restoreScroll } = closing
    closing = DEFAULT_CLOSE
    swipe.release()
    leaveKeyboard?.()
    leaveKeyboard = null
    setState('closed')
    watchQuery()
    const restore = restoreScroll()
    release?.({ restore })
    release = null
    // R-92: beside the page, focus goes back only if it was still in the sidepanel. A modal one
    // holds focus, or Safari left it on the body: it always goes back. R-97: removed while open
    // (a route closed it), only if focus is lost: nowhere, on the body, or in the dialog. Focus the
    // page has already put elsewhere stays there.
    // A close the user started can finish after the page removed the dialog: removing it ends
    // the closing transition early (a route that changed as it closed). That is a removal too.
    const gone = removed || !dialog.isConnected
    const active = document.activeElement
    const restoresFocus = gone
      ? !active || active === document.body || dialog.contains(active)
      : mode === 'modal' || dialog.contains(active)
    // Before `close()`: the browser's own focus restoring there is not the user's choice (R-92).
    besidePage?.abort()
    besidePage = null
    backToTop(dialog)
    if (dialog.open) dialog.close()
    endInertness()
    delete dialog.dataset.mode
    mode = 'modal'
    const target = returnFocus
    returnFocus = null
    const reason = closedBecause
    closedBecause = 'api'
    // The page can take focus now. A listener that cancels this puts it where the page wants (R-85).
    // Also sent on removal, so React's `returnFocus` can act there (R-97).
    if (
      !dialog.dispatchEvent(
        new CustomEvent('sf:closed', {
          cancelable: true,
          detail: {
            reason,
            opener: target?.isConnected ? target : null,
            restoresFocus,
          },
        }),
      )
    )
      return
    // A page left at the top (a router moved on) must not scroll back to the opener.
    if (
      focusBack &&
      restoresFocus &&
      target?.isConnected &&
      document.activeElement !== target
    )
      target.focus({ preventScroll: !restore })
  }

  const closeWith = async (
    reason: DialogCloseReason,
    options: CloseOptions,
  ) => {
    if (state !== 'open') return
    const run = ++closeRun
    closing = options
    closedBecause = reason
    // However it closes, it moves on from where a finger holds it, with no jump (R-51).
    swipe.release()
    setState('closing')
    emit({ open: false, reason })
    await transitionsDone(dialog)
    // A close with options (a followed link) decides about the scroll at `finish`. Without a
    // transition (reduced motion, closed while opening) that would come before the rest of the
    // click's handlers, a router's among them: wait one task so the URL is current (R-11).
    if (options !== DEFAULT_CLOSE)
      await new Promise((resolve) => setTimeout(resolve, 0))
    // Read through the getter: the state may have changed while waiting.
    if (run === closeRun && controller.state === 'closing') finish()
  }

  const controller: DialogController = {
    element: dialog,
    get state() {
      return state
    },
    open(opener) {
      if (state === 'open') return
      if (state === 'closing') {
        // Opened again while closing: it never left the page, and focus never left it, so it stays
        // where it is (no `autofocus()`).
        closeRun++
        closing = DEFAULT_CLOSE
        setState('open')
        emit({ open: true })
        return
      }
      returnFocus = opener ?? currentOpener()
      if (wantsInline()) {
        showAs('inline')
        focusIn()
      } else {
        showAs('modal')
        autofocus()
      }
      setState('open')
      watchQuery()
      emit({ open: true })
    },
    close(reason = 'api') {
      return closeWith(reason, DEFAULT_CLOSE)
    },
    destroy() {
      abort.abort()
      if (state !== 'closed') finish(true)
      delete dialog.dataset.state
      controllers.delete(dialog)
      live.delete(controller)
    },
  }

  // The script handles the backdrop itself, so a drag that ends on it is not a click (R-03).
  dialog.removeAttribute('closedby')

  // While blocked, Escape is stopped before it becomes a close request: Chromium honours a
  // refused `cancel` only once per user action, and closes the dialog on the next Escape (R-81).
  dialog.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return
      if (!dismissible(dialog)) {
        event.preventDefault()
        return
      }
      // R-91: a non-modal dialog gets no close request for Escape; this one closes itself, unless
      // a popover, menu or dialog opened from it has the key.
      if (mode !== 'inline' || state !== 'open' || event.defaultPrevented)
        return
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('dialog') !== dialog) return
      if (inOpenPopover(target)) return
      event.preventDefault()
      dismiss('escape')
    },
    on,
  )
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault()
      dismiss('escape')
    },
    on,
  )
  // The browser closed it without asking (a second Escape in Chromium, `dialog.close()` elsewhere).
  dialog.addEventListener(
    'close',
    () => {
      if (state === 'closed') return
      // Late: the event of an earlier `dialog.close()` (ours at `finish`), which comes a task after
      // it. The dialog has been opened again since, so it is not closing now (SUB-39).
      if (dialog.open) return
      // Blocked (R-81): back at once, as if it had never closed; the page is still locked.
      if (state === 'open' && !dismissible(dialog)) {
        // Not when it has left the document, which `showModal()` would throw on.
        if (!dialog.isConnected) return
        if (mode === 'inline') dialog.show()
        else dialog.showModal()
        autofocus()
        return
      }
      if (state === 'open') emit({ open: false, reason: 'api' })
      closeRun++
      finish()
    },
    on,
  )
  dialog.addEventListener(
    'pointerdown',
    (event) => {
      pressedOnBackdrop = onBackdrop(dialog, event)
    },
    on,
  )
  dialog.addEventListener(
    'click',
    (event) => {
      if (mode === 'modal' && pressedOnBackdrop && onBackdrop(dialog, event))
        dismiss('backdrop')
      pressedOnBackdrop = false
    },
    on,
  )
  // `<form method="dialog">` closes natively; the script runs the closing transition first.
  dialog.addEventListener(
    'submit',
    (event) => {
      const form = event.target
      if (!(form instanceof HTMLFormElement) || form.method !== 'dialog') return
      if (form.closest('dialog') !== dialog) return
      event.preventDefault()
      const submitter = (event as SubmitEvent).submitter
      if (!dismissible(dialog)) return
      if (submitter instanceof HTMLButtonElement)
        dialog.returnValue = submitter.value
      void controller.close('button')
    },
    on,
  )
  // Invoker Commands, where the browser has them.
  dialog.addEventListener(
    'command',
    (event) => {
      const { command, source } = event as CommandLikeEvent
      if (command === 'show-modal') {
        event.preventDefault()
        controller.open(source instanceof HTMLElement ? source : null)
      } else if (command === 'close' || command === 'request-close') {
        event.preventDefault()
        dismiss('button')
      }
    },
    on,
  )

  setState(state)
  // Opened natively before the script ran (a `commandfor` button pressed early).
  if (state === 'open' && dialog.matches(':modal')) {
    release = lockScroll()
    leaveKeyboard = makeKeyboardRoom(dialog)
  }

  controllers.set(dialog, controller)
  closers.set(controller, closeWith)
  openers.set(controller, () => returnFocus)
  live.add(controller)
  return controller
}

/** Closes with options the public `close` does not offer. Not exported from the package. */
export function closeDialog(
  controller: DialogController,
  reason: DialogCloseReason,
  options: CloseOptions,
): Promise<void> {
  return closers.get(controller)?.(reason, options) ?? Promise.resolve()
}

/** The element that opened the dialog, while it is open. Not exported from the package. */
export function dialogOpener(controller: DialogController): HTMLElement | null {
  return openers.get(controller)?.() ?? null
}

/** The controller of a dialog, if it has one. */
export function getDialog(
  dialog: HTMLDialogElement,
): DialogController | undefined {
  return controllers.get(dialog)
}

/** Adds the behaviour to every `dialog[data-sf-dialog]` under `root`. Safe to call again. */
export function initDialogs(root: ParentNode = document): DialogController[] {
  return [
    ...root.querySelectorAll<HTMLDialogElement>('dialog[data-sf-dialog]'),
  ].map(createDialog)
}

/** Removes the behaviour from every dialog (before a client-side page swap, for example). */
export function destroyDialogs(): void {
  for (const controller of [...live]) controller.destroy()
}
