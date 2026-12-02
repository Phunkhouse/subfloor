/**
 * Swipe a sheet down to close it (R-49 to R-52). The platform has no such gesture for a `<dialog>`.
 *
 * Only a touch that starts in the sheet's header moves it. The header has `touch-action: none` in
 * CSS, so the browser does not scroll with that touch; the body keeps its own scrolling. Both use
 * the same conditions (dialog.css): `data-placement="bottom"`, no `data-swipe="off"`, and a device
 * mainly used by touch.
 *
 * This file only moves the sheet and decides whether to close it. Closing is the dialog's own, so
 * the reason, focus and the scroll lock work as for any other close.
 */

/** The touch is a swipe once it has gone down this far (px). A tap may move a little. */
const START = 8
/** Let go past this (px), or past half of a shorter sheet, and it closes. */
const CLOSE_DISTANCE = 100
/**
 * A quick flick closes it sooner: this fast (px/ms) over the last moments (ms) before letting go.
 * The distance (px) keeps a hasty tap on the title from being one.
 */
const FLICK_DISTANCE = 24
const FLICK_SPEED = 0.5
const FLICK_TIME = 100

/**
 * Where no swipe starts: controls in a header that use the finger's movement themselves, and the
 * header's actions, where a press is always a press (R-96).
 */
const OWN_GESTURE =
  'input, select, textarea, [contenteditable]:not([contenteditable="false"]), .sf-dialog__actions'

export interface SheetSwipe {
  /** Lets go of the sheet, which then moves by its own transition from where it is. */
  release(): void
}

export function trackSheetSwipe(
  dialog: HTMLDialogElement,
  {
    signal,
    canSwipe,
    close,
  }: { signal: AbortSignal; canSwipe: () => boolean; close: () => void },
): SheetSwipe {
  let touch: AbortController | null = null
  let inline: { transform: string; transition: string } | null = null

  const release = () => {
    touch?.abort()
    touch = null
    if (!inline) return
    // Reading the style records where the sheet is now: its next transition starts from there.
    void getComputedStyle(dialog).transform
    dialog.style.transform = inline.transform
    dialog.style.transition = inline.transition
    inline = null
  }

  const start = (down: PointerEvent) => {
    touch = new AbortController()
    const { pointerId, clientX, clientY } = down
    let from = 0
    let recent = [{ y: clientY, time: down.timeStamp }]

    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      const distance = event.clientY - clientY
      recent = recent.filter((p) => event.timeStamp - p.time <= FLICK_TIME)
      recent.push({ y: event.clientY, time: event.timeStamp })
      if (!inline) {
        if (distance < START || distance <= Math.abs(event.clientX - clientX))
          return
        // Caught while it still moves (opening, or going back): it goes on from where it is.
        // Less the pixels that made it a swipe, so it does not jump as it starts. Not less the whole
        // first move: a quick one is long, and the sheet would stay that far behind the finger.
        from =
          new DOMMatrixReadOnly(getComputedStyle(dialog).transform).m42 - START
        inline = {
          transform: dialog.style.transform,
          transition: dialog.style.transition,
        }
        dialog.style.transition = 'none'
      }
      dialog.style.transform = `translateY(${Math.max(0, from + distance)}px)`
    }

    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      const swiped = inline !== null
      const distance = event.clientY - clientY
      const first = recent.find((p) => event.timeStamp - p.time <= FLICK_TIME)
      const time = first ? event.timeStamp - first.time : 0
      const speed = first && time > 0 ? (event.clientY - first.y) / time : 0
      const far = Math.min(CLOSE_DISTANCE, dialog.offsetHeight / 2)
      const flick = distance > FLICK_DISTANCE && speed > FLICK_SPEED
      // Closing lets go of the sheet itself; otherwise it goes back.
      if (swiped && (distance > far || flick)) close()
      else release()
    }

    const onCancel = (event: PointerEvent) => {
      if (event.pointerId === pointerId) release()
    }

    // On the window: the finger may leave the sheet, and its first target may leave the page.
    const on = { signal: touch.signal, capture: true }
    window.addEventListener('pointermove', onMove, on)
    window.addEventListener('pointerup', onUp, on)
    window.addEventListener('pointercancel', onCancel, on)
  }

  dialog.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'touch' || !event.isPrimary) return
      const target = event.target instanceof Element ? event.target : null
      const header = target?.closest('.sf-dialog__header')
      if (!header || header.closest('dialog') !== dialog) return
      if (target?.closest(OWN_GESTURE)) return
      if (
        dialog.dataset.placement !== 'bottom' ||
        dialog.dataset.swipe === 'off' ||
        !matchMedia('(pointer: coarse)').matches ||
        !canSwipe()
      )
        return
      release()
      start(event)
    },
    { signal },
  )

  return { release }
}
