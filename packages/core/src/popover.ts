import type { OpenChangeDetail } from './dialog'
import { currentOpener, trackPresses } from './opener'
import { transitionsDone } from './transitions'

// Re-exported so an ejected popover adapter finds it next to the behaviour.
export type { OpenChangeDetail } from './dialog'

/**
 * Behaviour for a non-modal panel: an element with `popover="auto"` and `data-sf-popover`, opened
 * by a `popovertarget` button. The platform already gives the top layer (never clipped, R-16),
 * light dismiss on an outside press and Escape, and the toggle without JavaScript (R-18, R-21);
 * CSS anchor positioning places it (R-17). This adds what it does not (docs/SPEC.md):
 *
 * - one `sf:open-change` per change, with the reason (`escape`, `outside`, `toggle`, `select`,
 *   `tab`, `api`), and `aria-expanded` on the buttons that control it (R-20);
 * - `data-state="open|closing|closed"`, `closing` until the exit transition ends (R-20);
 * - focus back on the button after Escape or a choice, also in Safari, where a clicked button
 *   never took focus (R-18);
 * - `--sf-popover-room`, the larger room above or below its anchor, which limits its height. CSS
 *   alone cannot do that everywhere: Firefox places a panel stretched into that room wrongly on a
 *   scrolled page, and Chromium tries too few places to have any for tall panels (R-17).
 */

export type PopoverCloseReason =
  'escape' | 'outside' | 'toggle' | 'select' | 'tab' | 'api'
export type PopoverState = 'open' | 'closing' | 'closed'

export interface PopoverController {
  readonly element: HTMLElement
  readonly state: PopoverState
  /** Shows it. `opener` gets focus back after Escape; by default the button that opened it. */
  show(opener?: HTMLElement | null): void
  /** Hides it, if open. */
  hide(reason?: PopoverCloseReason): void
  /** The buttons that control it (`popovertarget` or `commandfor` its id). */
  invokers(): HTMLElement[]
  /** Removes the behaviour; the popover is hidden if open. */
  destroy(): void
}

/** Toggle events in the parts the code uses (`ToggleEvent` is missing from older DOM libs). */
interface ToggleLikeEvent extends Event {
  newState: 'open' | 'closed'
}

/**
 * The element that `panel` is placed beside: one of `near`, or an element around one, with the
 * `anchor-name` that the panel points at. Null without anchor positioning.
 */
function findAnchor(panel: HTMLElement, near: Iterable<Element>) {
  const name = getComputedStyle(panel).getPropertyValue('position-anchor')
  if (!name.startsWith('--')) return null
  for (const start of near)
    for (let el: Element | null = start; el; el = el.parentElement) {
      const names = getComputedStyle(el).getPropertyValue('anchor-name')
      if (names.split(',').some((own) => own.trim() === name)) return el
    }
  return null
}

const controllers = new WeakMap<HTMLElement, PopoverController>()
const live = new Set<PopoverController>()

/** Adds the behaviour to a `[popover]` element, or returns the controller it already has. */
export function createPopover(element: HTMLElement): PopoverController {
  const existing = controllers.get(element)
  if (existing) return existing
  trackPresses()

  const abort = new AbortController()
  const on = { signal: abort.signal }
  let state: PopoverState = element.matches(':popover-open') ? 'open' : 'closed'
  let reason: PopoverCloseReason | null = null
  let opener: HTMLElement | null = null
  let explicitOpener: HTMLElement | null = null
  let run = 0

  const setState = (next: PopoverState) => {
    state = next
    element.dataset.state = next
  }
  const emit = (detail: OpenChangeDetail<PopoverCloseReason>) =>
    element.dispatchEvent(new CustomEvent('sf:open-change', { detail }))
  const invokers = () => {
    if (!element.id) return []
    const id = CSS.escape(element.id)
    return [
      ...document.querySelectorAll<HTMLElement>(
        `[popovertarget="${id}"], [commandfor="${id}"]`,
      ),
    ]
  }
  const setExpanded = (open: boolean) => {
    for (const button of invokers())
      button.setAttribute('aria-expanded', String(open))
  }

  // Why it is about to close, noted where the cause is visible (before the browser acts).
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && element.matches(':popover-open'))
        reason ??= 'escape'
    },
    { capture: true, signal: abort.signal },
  )
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!element.matches(':popover-open')) return
      const target = event.target instanceof Node ? event.target : null
      if (!target || element.contains(target)) return
      const onInvoker = invokers().some((button) => button.contains(target))
      reason ??= onInvoker ? 'toggle' : 'outside'
    },
    { capture: true, signal: abort.signal },
  )

  // Its height limit (R-17): measured as it opens, and again while it is open.
  const measureRoom = () => {
    const near = invokers()
    if (opener?.isConnected) near.unshift(opener)
    const anchor = findAnchor(element, near)
    if (!anchor) {
      element.style.removeProperty('--sf-popover-room')
      return
    }
    const { top, bottom } = anchor.getBoundingClientRect()
    const height = document.documentElement.clientHeight
    const room = Math.min(height, Math.max(top, height - bottom))
    element.style.setProperty('--sf-popover-room', `${Math.floor(room)}px`)
  }
  const measureAgain = (event: Event) => {
    if (!element.matches(':popover-open')) return
    // Scrolling inside the panel moves nothing around it.
    if (event.target instanceof Node && element.contains(event.target)) return
    measureRoom()
  }
  window.addEventListener('resize', measureAgain, on)
  window.addEventListener('scroll', measureAgain, {
    capture: true,
    passive: true,
    signal: abort.signal,
  })

  const recordOpen = () => {
    if (state === 'open') return
    run++
    setState('open')
    setExpanded(true)
    emit({ open: true })
  }

  // Closing is recorded on `beforetoggle`, which fires at the moment it closes. The `toggle` event
  // is queued and can come much later (seen in WebKit under load): until then the state, the
  // button's `aria-expanded` and `sf:open-change` would still say open (SUB-15).
  let closedBecause: PopoverCloseReason = 'api'
  element.addEventListener(
    'beforetoggle',
    (event) => {
      if ((event as ToggleLikeEvent).newState === 'open') {
        opener = explicitOpener ?? currentOpener()
        explicitOpener = null
        reason = null
        measureRoom()
        return
      }
      // Opened and closed before the queued toggle event: report the opening first.
      recordOpen()
      closedBecause = reason ?? 'api'
      reason = null
      run++
      setState('closing')
      setExpanded(false)
      emit({ open: false, reason: closedBecause })
    },
    on,
  )
  element.addEventListener(
    'toggle',
    (event) => {
      if ((event as ToggleLikeEvent).newState === 'open') {
        // Opening can still be cancelled at `beforetoggle`, so it is recorded here, once it held.
        if (element.matches(':popover-open')) recordOpen()
        return
      }
      if (state !== 'closing') return
      const current = run
      // Escape and a choice give focus back to the button; an outside press or Tab leaves it where
      // the user put it. The browser does this too, except in Safari (nothing was focused). Done
      // here, after the browser's own focus step. That step can also land on an element around the
      // button, such as a scroll row Safari focused on the press (R-137).
      const focused = document.activeElement
      if (
        (closedBecause === 'escape' || closedBecause === 'select') &&
        opener?.isConnected &&
        (focused === document.body ||
          element.contains(focused) ||
          (focused !== opener && !!focused?.contains(opener)))
      )
        // Without the browser's scroll, as the menu's items (R-84): the button is beside the panel,
        // so already on screen.
        opener.focus({ preventScroll: true })
      void transitionsDone(element).then(() => {
        if (current === run && state === 'closing') setState('closed')
      })
    },
    on,
  )

  const controller: PopoverController = {
    element,
    get state() {
      return state
    },
    show(from) {
      if (element.matches(':popover-open')) return
      explicitOpener = from ?? null
      element.showPopover()
    },
    hide(why = 'api') {
      if (!element.matches(':popover-open')) return
      // A cause already noted (Escape, an outside press) wins over a later call.
      reason ??= why
      element.hidePopover()
    },
    invokers,
    destroy() {
      abort.abort()
      if (element.matches(':popover-open')) element.hidePopover()
      // The toggle event is no longer handled: reset what it would have.
      setExpanded(false)
      delete element.dataset.state
      element.style.removeProperty('--sf-popover-room')
      controllers.delete(element)
      live.delete(controller)
    },
  }

  setState(state)
  setExpanded(state === 'open')
  if (state === 'open') measureRoom()
  controllers.set(element, controller)
  live.add(controller)
  return controller
}

/** Adds the behaviour to every `[data-sf-popover]` under `root`. Safe to call again. */
export function initPopovers(root: ParentNode = document): PopoverController[] {
  return [...root.querySelectorAll<HTMLElement>('[data-sf-popover]')].map(
    createPopover,
  )
}

/** Removes the behaviour from every popover (before a client-side page swap, for example). */
export function destroyPopovers(): void {
  for (const controller of [...live]) controller.destroy()
}
