/**
 * Buttons (`button.sf-button`) are native. This fills the gaps of a busy one (docs/SPEC.md):
 *
 * - `disabled` would drop keyboard focus to the page, so a busy button has `aria-busy` and
 *   `aria-disabled`, which block nothing by themselves. Its presses are blocked here, and so is a
 *   submit that no press started, such as `requestSubmit()` (R-43).
 * - A button with `data-sf-busy-on-submit` becomes busy as its form is sent the normal way (R-45).
 *
 * A link (`a.sf-button`) that shows it is loading is never blocked (R-46).
 */

const BUSY = 'button.sf-button[aria-busy="true"]'

/** How long a button stays busy after its form was sent, if the page stays (ms). */
export const BUSY_ON_SUBMIT_TIMEOUT = 10_000

/** Buttons that became busy on submit, each with the timer that ends it. */
const sent = new Map<HTMLElement, number>()
let listening = false

/**
 * Makes a button busy, or not: it keeps focus, and presses on it are blocked meanwhile, so its own
 * click listeners do not run. From then on only you end it, also after `busyOnSubmit`. Ending it
 * removes `aria-disabled`, also one you set yourself.
 */
export function setButtonBusy(button: HTMLButtonElement, busy: boolean): void {
  initButtons()
  // A timer from an earlier submit must not end this state (R-45).
  window.clearTimeout(sent.get(button))
  sent.delete(button)
  if (busy) {
    button.setAttribute('aria-busy', 'true')
    button.setAttribute('aria-disabled', 'true')
    return
  }
  button.removeAttribute('aria-busy')
  button.removeAttribute('aria-disabled')
}

function block(event: Event) {
  event.preventDefault()
  event.stopImmediatePropagation()
}

function onClick(event: Event) {
  if (event.target instanceof Element && event.target.closest(BUSY))
    block(event)
}

function onSubmitStart(event: SubmitEvent) {
  const form = event.target
  const { submitter } = event
  // Without a submitter, no button was pressed: any busy submit button of the form counts. They
  // are found by their own `form`, as they may be outside it.
  const busy = submitter
    ? submitter.matches(BUSY)
    : [...document.querySelectorAll<HTMLButtonElement>(BUSY)].some(
        (button) => button.type === 'submit' && button.form === form,
      )
  if (busy) block(event)
}

/** After the page's own listeners: a submit they cancelled is handled by script, with `busy`. */
function onSubmitEnd(event: SubmitEvent) {
  const { submitter: button, target: form } = event
  if (
    event.defaultPrevented ||
    !(button instanceof HTMLButtonElement) ||
    !(form instanceof HTMLFormElement) ||
    !button.matches('.sf-button[data-sf-busy-on-submit]')
  )
    return
  // It only closes its dialog, and would still be busy when that opens again.
  const method =
    button.getAttribute('formmethod') ?? form.getAttribute('method')
  if (method?.toLowerCase() === 'dialog') return

  // The form's data is already collected, and `aria-disabled` does not leave the button out of it,
  // as `disabled` would: its name and value are sent.
  setButtonBusy(button, true)
  // The page may stay: a download, or another tab.
  const timeout = Number(button.dataset.sfBusyOnSubmit)
  sent.set(
    button,
    window.setTimeout(
      () => setButtonBusy(button, false),
      timeout > 0 ? timeout : BUSY_ON_SUBMIT_TIMEOUT,
    ),
  )
}

/** The browser kept the page as it was and shows it again, busy buttons too. */
function onPageShow(event: PageTransitionEvent) {
  if (!event.persisted) return
  for (const button of [...sent.keys()])
    setButtonBusy(button as HTMLButtonElement, false)
}

/** Blocks presses on busy buttons, now and later, everywhere on the page. Safe to call again. */
export function initButtons(): void {
  if (listening) return
  listening = true
  // On the window, while the event goes down: before any listener on the page, and before React's,
  // which the Next.js App Router puts on the document.
  window.addEventListener('click', onClick, true)
  window.addEventListener('submit', onSubmitStart, true)
  window.addEventListener('submit', onSubmitEnd)
  window.addEventListener('pageshow', onPageShow)
}
