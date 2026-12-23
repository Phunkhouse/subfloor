/**
 * Room for a phone's keyboard in an open modal dialog (R-215).
 *
 * The gap: iOS and Android lay the keyboard over the page without making it smaller, and the page
 * behind a modal does not scroll. So a field low in a sheet, and its buttons, stayed covered with no
 * way to reach them. CSS has nothing for it that Safari knows (`keyboard-inset-*` and
 * `interactive-widget` are Chromium's and Firefox's), so this measures the part of the page left in
 * view. The dialog gets `data-keyboard`, with what is out of view above and below as
 * `--sf-keyboard-top` and `--sf-keyboard-bottom` for dialog.css, and the field being typed in is
 * kept in view.
 *
 * Safari says that the keyboard is there only once it has slid in, and moves the whole page up for
 * a covered field meanwhile. So the dialog does not wait for it: a touch on a field makes room at
 * once, for the height the keyboard had last time, and the measured one corrects it. Leaving the
 * field gives the room back as the keyboard slides out.
 */

/** Fields that open the keyboard. */
const TYPED =
  'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type="radio"], [type="checkbox"], [type="file"], [type="range"], [type="color"], [type="button"], [type="submit"], [type="reset"])'

/** Less than this is no keyboard: a scrollbar along the bottom, or rounding (px). */
const SMALLEST = 40

/** How often to measure, for a while after each event: Safari corrects its numbers without one (ms). */
const AGAIN = 100
const SETTLED = 3500

/** How long to wait for a keyboard that room was made for, or that should be sliding out (ms). */
const COMING = 2500
const GOING = 3000

/** A focus this soon after a touch comes from it, and opens the keyboard (ms). */
const TOUCHED = 1000

/** A field left for the next one: its focus comes within this time (ms). */
const NEXT_FIELD = 150

/** Where a field's middle is while Safari looks at it, from the top (px); see `lift`. */
const HIGH = 80

/** The transition in dialog.css, and a little more (ms). */
const MOVED = 350

/** Safari on an iPhone or iPad, and the other browsers there: they are Safari inside. */
const isIOS = () => CSS.supports('-webkit-touch-callout', 'none')

/** The keyboard's height the last time; 0 where none came (a real keyboard is connected). */
let known: number | null = null

/** The height to make room for before the keyboard is there; 0 to wait for it. */
function expected(page: number): number {
  if (known !== null) return known < page - 100 ? known : 0
  // The first time, on an iPhone held upright: its keyboard and Safari's bar above it. Elsewhere
  // sizes differ too much, or the browser makes the page smaller itself.
  const iPhone = isIOS() && window.innerWidth < 500
  return iPhone && page > window.innerWidth ? Math.round(page * 0.46) : 0
}

function opensKeyboard(field: Element | null): field is HTMLElement {
  return (
    field instanceof HTMLElement &&
    field.matches(TYPED) &&
    !field.matches('[readonly], :disabled, [inputmode="none"]')
  )
}

/** Starts making room in the dialog; returns the function that stops it and leaves nothing behind. */
export function makeKeyboardRoom(dialog: HTMLDialogElement): () => void {
  const view = window.visualViewport
  if (!view) return () => {}
  const abort = new AbortController()
  const on = { signal: abort.signal }
  /** The height room is made for; 0 for none. */
  let room = 0
  /** Until when to trust `room` rather than what the browser says: it says it late. */
  let coming = 0
  let going = 0
  let touchedAt = -Infinity
  let watch: ReturnType<typeof setInterval> | undefined
  let blurred: ReturnType<typeof setTimeout> | undefined
  let removed: ReturnType<typeof setTimeout> | undefined
  let frame = 0
  /** Puts the dialog back while `lift` has it moved. */
  let drop: (() => void) | null = null
  let lifted = 0
  /** Where the last tap began. */
  let pressed: EventTarget | null = null
  /** The most that was covered for a field. */
  let most = { covered: 0, field: null as Element | null, page: 0 }

  const typing = () => {
    const field = document.activeElement
    return opensKeyboard(field) && field.closest('dialog') === dialog
      ? field
      : null
  }

  /** Keeps the field in view while the dialog changes its size. */
  const reveal = () => {
    cancelAnimationFrame(frame)
    const end = performance.now() + MOVED
    const step = () => {
      if (room === 0) return
      typing()?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      if (performance.now() < end) frame = requestAnimationFrame(step)
    }
    step()
  }

  const remove = () => {
    dialog.removeAttribute('data-keyboard')
    dialog.style.removeProperty('--sf-keyboard-top')
    dialog.style.removeProperty('--sf-keyboard-bottom')
  }

  const show = (height: number, top: number) => {
    dialog.setAttribute('data-keyboard', 'open')
    dialog.style.setProperty('--sf-keyboard-top', `${top}px`)
    dialog.style.setProperty(
      '--sf-keyboard-bottom',
      `${Math.max(0, height - top)}px`,
    )
  }

  const make = (height: number, top: number) => {
    const changed = height !== room
    // Measured again on its way back: `removed` still has to come.
    if (height === 0 && !changed) return
    clearTimeout(removed)
    room = height
    if (height === 0) {
      // Its own size again, with the same transition.
      dialog.setAttribute('data-keyboard', 'closing')
      removed = setTimeout(remove, MOVED)
      return
    }
    show(height, top)
    // Only when the keyboard changed: a page moved by hand must not scroll the dialog back.
    if (changed) reveal()
  }

  /** The page's height without the keyboard. Safari makes `innerHeight` smaller for a moment. */
  const page = () =>
    Math.max(window.innerHeight, document.documentElement.clientHeight)

  const fit = () => {
    const now = performance.now()
    const whole = page()
    // Zooming in makes the visible part smaller too, but covers nothing: count it at its full size.
    let covered = Math.round(whole - view.height * view.scale)
    if (covered < SMALLEST) {
      most.covered = 0
      going = 0
      if (now < coming) return
      if (coming > 0) known = 0
      coming = 0
      make(0, 0)
      return
    }
    if (now < going) return
    // Zoomed in with the keyboard open: the person moves the page about, so the dialog stays put.
    if (view.scale > 1.01) return
    // Safari sometimes forgets its own bar above the keyboard a moment later, and Save would go
    // under it: for one field, the room only grows.
    const field = document.activeElement
    if (field === most.field && whole === most.page)
      covered = Math.max(covered, most.covered)
    most = { covered, field, page: whole }
    coming = 0
    known = covered
    make(covered, Math.max(0, Math.round(view.offsetTop)))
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
    'pointerdown',
    (event) => {
      if (event.pointerType === 'touch') touchedAt = performance.now()
    },
    on,
  )
  /**
   * Safari reads the field's place right after `focusin`, and moves the whole page to have it in the
   * middle of what the keyboard leaves, also when the dialog makes room itself. So until the next
   * frame, before anything is drawn, the field is near the top, where Safari leaves the page alone.
   * The rest of the tap comes in that time, and would land on whatever is under the finger then: it
   * is sent on to where the tap began.
   */
  const lift = (field: HTMLElement, then: () => void) => {
    drop?.()
    const { transition, translate } = dialog.style
    const { top, height } = field.getBoundingClientRect()
    dialog.style.transition = 'none'
    dialog.style.translate = `0 ${Math.min(0, Math.round(HIGH - top - height / 2))}px`
    drop = () => {
      drop = null
      cancelAnimationFrame(lifted)
      dialog.style.translate = translate
      // Reading a size applies it, so that nothing of this is animated.
      void dialog.offsetHeight
      dialog.style.transition = transition
    }
    lifted = requestAnimationFrame(() => {
      drop?.()
      then()
    })
  }

  const sendOn = (event: MouseEvent) => {
    if (!drop || !event.isTrusted || !pressed || event.target === pressed)
      return
    event.stopImmediatePropagation()
    event.preventDefault()
    const Kind = event instanceof PointerEvent ? PointerEvent : MouseEvent
    pressed.dispatchEvent(new Kind(event.type, event))
  }
  const first = { ...on, capture: true }
  window.addEventListener('mouseup', sendOn, first)
  window.addEventListener('click', sendOn, first)
  dialog.addEventListener(
    'mousedown',
    (event) => {
      pressed = event.target
    },
    first,
  )
  dialog.addEventListener(
    'focusin',
    () => {
      clearTimeout(blurred)
      const now = performance.now()
      going = 0
      const field = typing()
      if (field && room === 0 && now - touchedAt < TOUCHED) {
        const height = view.scale > 1.01 ? 0 : expected(page())
        if (height > 0) {
          coming = now + COMING
          if (isIOS()) lift(field, () => make(height, 0))
          else make(height, 0)
        }
      } else if (room > 0) reveal()
      follow()
    },
    on,
  )
  dialog.addEventListener(
    'focusout',
    () => {
      clearTimeout(blurred)
      blurred = setTimeout(() => {
        if (room === 0 || typing()) return
        coming = 0
        going = performance.now() + GOING
        make(0, 0)
        follow()
      }, NEXT_FIELD)
    },
    on,
  )

  return () => {
    abort.abort()
    clearInterval(watch)
    clearTimeout(blurred)
    clearTimeout(removed)
    cancelAnimationFrame(frame)
    drop?.()
    remove()
  }
}
