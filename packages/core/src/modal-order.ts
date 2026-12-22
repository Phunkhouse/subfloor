/**
 * Which open modal dialog is on top, whichever comes first in the HTML (R-23, SUB-114).
 *
 * The gap: the platform has no list of the top layer. Every way to open a dialog sets its `open`
 * attribute, so this keeps the order in which that happened, for plain `showModal()` and another
 * copy of the core too. Hit testing would tell as well (only the top modal dialog is not inert), but
 * WebKit still gives an old answer right after a dialog closes, so it is asked only once, for
 * dialogs that were open before this started.
 */

/** Open dialogs, the last opened at the end. */
let opened: HTMLDialogElement[] = []
let observer: MutationObserver | null = null

function note(records: MutationRecord[]) {
  for (const { target } of records) {
    if (!(target instanceof HTMLDialogElement)) continue
    opened = opened.filter((dialog) => dialog !== target && dialog.isConnected)
    if (target.open) opened.push(target)
  }
}

/** Starts keeping the order; repeats do nothing. */
export function trackModals(): void {
  if (observer || typeof document === 'undefined') return
  observer = new MutationObserver(note)
  observer.observe(document, { attributeFilter: ['open'], subtree: true })
  opened = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')]
  if (opened.length < 2) return
  const top = document
    .elementFromPoint?.(innerWidth / 2, innerHeight / 2)
    ?.closest('dialog')
  const found = opened.find((dialog) => dialog === top)
  if (found) opened = [...opened.filter((dialog) => dialog !== found), found]
}

/** The topmost open modal dialog that `counts`, or null. */
export function topModal(
  counts: (dialog: HTMLDialogElement) => boolean,
): HTMLDialogElement | null {
  trackModals()
  // Opened or closed just now, in this same task.
  note(observer?.takeRecords() ?? [])
  return (
    opened.findLast((dialog) => dialog.matches(':modal') && counts(dialog)) ??
    null
  )
}
