/**
 * Room for a phone's keyboard in an open modal dialog (R-215).
 *
 * The gap: iOS and Android lay the keyboard over the page without making it smaller, and the page
 * behind a modal does not scroll. So a field low in a sheet, and its buttons, stayed covered with no
 * way to reach them. CSS has nothing for it that Safari knows (`keyboard-inset-*` and
 * `interactive-widget` are Chromium's and Firefox's), so this measures the part of the page left in
 * view. The dialog gets `data-keyboard`, with what is out of view above and below as
 * `--sf-keyboard-top` and `--sf-keyboard-bottom` for dialog.css, and the field being typed in is
 * scrolled into view.
 */

/** Fields that open the keyboard. */
const TYPED =
  'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type="radio"], [type="checkbox"], [type="file"], [type="range"], [type="color"], [type="button"], [type="submit"], [type="reset"])'

/** Less than this is no keyboard: a scrollbar along the bottom, or rounding (px). */
const SMALLEST = 40

/**
 * How often, and for how long after the last event, to measure again (ms). As the keyboard slides in,
 * Safari gives `innerHeight` as the visible height too, as if nothing were covered, and puts it
 * right later without an event; its toolbar changes the page's height on the way as well.
 */
const AGAIN = 100
const SETTLED = 2000

/** Starts making room in the dialog; returns the function that stops it and leaves nothing behind. */
export function makeKeyboardRoom(dialog: HTMLDialogElement): () => void {
  const view = window.visualViewport
  if (!view) return () => {}
  const abort = new AbortController()
  const on = { signal: abort.signal }
  let covered = 0
  let watch: ReturnType<typeof setInterval> | undefined

  const clear = () => {
    covered = 0
    dialog.removeAttribute('data-keyboard')
    dialog.style.removeProperty('--sf-keyboard-top')
    dialog.style.removeProperty('--sf-keyboard-bottom')
  }

  const reveal = () => {
    const field = document.activeElement
    if (
      covered > 0 &&
      field?.matches(TYPED) &&
      field.closest('dialog') === dialog
    )
      field.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  const fit = () => {
    // Zooming in makes the visible part smaller too, but covers nothing: count it at its full size.
    const next = Math.round(window.innerHeight - view.height * view.scale)
    if (next < SMALLEST) {
      if (covered > 0) clear()
      return
    }
    // Zoomed in with the keyboard open: the person moves the page about, so the dialog stays put.
    if (view.scale > 1.01) return
    const top = Math.max(0, Math.round(view.offsetTop))
    dialog.setAttribute('data-keyboard', '')
    dialog.style.setProperty('--sf-keyboard-top', `${top}px`)
    dialog.style.setProperty(
      '--sf-keyboard-bottom',
      `${Math.max(0, next - top)}px`,
    )
    // Only when the keyboard changed: a page moved by hand must not scroll the dialog back.
    const changed = next !== covered
    covered = next
    if (changed) reveal()
  }

  /** Now, and until it has settled. */
  const follow = () => {
    fit()
    clearInterval(watch)
    const end = performance.now() + SETTLED
    watch = setInterval(() => {
      fit()
      if (performance.now() > end) clearInterval(watch)
    }, AGAIN)
  }

  fit()
  view.addEventListener('resize', follow, on)
  view.addEventListener('scroll', follow, on)
  window.addEventListener('resize', follow, on)
  dialog.addEventListener(
    'focusin',
    () => {
      reveal()
      follow()
    },
    on,
  )

  return () => {
    abort.abort()
    clearInterval(watch)
    clear()
  }
}
