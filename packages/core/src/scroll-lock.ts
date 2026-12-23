/**
 * Page scroll lock for overlays.
 *
 * A modal `<dialog>` makes the page inert but does not stop it scrolling. `overflow: hidden` on the
 * root stops the wheel, the keyboard and touch (iOS Safari honours it for touch now; it did not
 * when this lock was first written, decision 0002). That is all a page without a classic scrollbar
 * gets: its body is not pinned, as pinning set the page's scroll position to 0, which iOS Safari
 * drew late: the page jumped to the top and back for two frames, and Safari's toolbar grew
 * (SUB-49, decision 0021). A scroll made by script while locked is put back at once.
 *
 * If the page has a classic scrollbar, the root keeps an empty scrollbar track while locked, so the
 * content does not move sideways (R-02), and the body is pinned at the current offset, which is
 * restored on release. `scrollbar-gutter` is not enough there: fixed-position elements ignore the
 * root's gutter.
 *
 * Locks nest: the page is released when the last one goes, and releasing twice does nothing.
 *
 * `release({ restore: false })` leaves the page at the top instead of the old offset: a client-side
 * router has moved to another page while it was locked (mobile nav, R-11).
 */

interface Lock {
  x: number
  y: number
  /** The body is pinned (a classic scrollbar), or only the root's overflow holds the page. */
  pinned: boolean
  html: Partial<Record<HtmlProp, string>>
  body: Partial<Record<BodyProp, string>>
  stopHolding: () => void
}

/**
 * On the page, not in this module: an ejected copy is a second module that locks the same page.
 * With a count of its own, each would save the other's locked styles and give them back last, and
 * the page would stay locked (R-214). Copies of other versions read it too: a change of its shape
 * needs a new name.
 */
const KEY = Symbol.for('subfloor.scroll-lock.1')

function shared(): { locks: number; saved: Lock | null } {
  const page = globalThis as { [KEY]?: { locks: number; saved: Lock | null } }
  return (page[KEY] ??= { locks: 0, saved: null })
}

// `overflow` before `overflowY`: giving back the shorthand clears both, then `overflowY` follows.
type HtmlProp = 'overflow' | 'overflowY' | 'scrollBehavior'
type BodyProp = 'position' | 'top' | 'left' | 'right'

const HTML_PROPS: HtmlProp[] = ['overflow', 'overflowY', 'scrollBehavior']
const BODY_PROPS: BodyProp[] = ['position', 'top', 'left', 'right']

/** Whether the page currently shows a scrollbar that takes up layout space. */
function hasClassicScrollbar(): boolean {
  return window.innerWidth - document.documentElement.clientWidth > 0
}

/** Scrolls at once, even when the page asks for smooth scrolling. */
function jumpTo(x: number, y: number) {
  const html = document.documentElement
  const behavior = html.style.scrollBehavior
  html.style.scrollBehavior = 'auto'
  window.scrollTo(x, y)
  html.style.scrollBehavior = behavior
}

export interface ReleaseOptions {
  /** Scroll back to where the page was when it was locked. Default `true`. */
  restore?: boolean
}

/** Locks page scrolling and returns the function that releases this lock. */
export function lockScroll(): (options?: ReleaseOptions) => void {
  const page = shared()
  if (page.locks++ === 0) {
    const html = document.documentElement
    const body = document.body
    const pinned = hasClassicScrollbar()
    const lock: Lock = {
      x: window.scrollX,
      y: window.scrollY,
      pinned,
      html: Object.fromEntries(HTML_PROPS.map((p) => [p, html.style[p]])),
      body: Object.fromEntries(BODY_PROPS.map((p) => [p, body.style[p]])),
      stopHolding: () => {},
    }
    page.saved = lock
    html.dataset.sfScrollLock = ''
    if (pinned) {
      html.style.overflowY = 'scroll'
      body.style.position = 'fixed'
      body.style.top = `${-lock.y}px`
      body.style.left = `${-lock.x}px`
      // Left and right (not a width) keep the body's own margins as they were.
      body.style.right = `${lock.x}px`
    } else {
      // Also for overlays that are not a dialog, which the CSS rule does not see.
      html.style.overflow = 'hidden'
      // A script can still scroll a root with `overflow: hidden`: put it back. `scroll` comes
      // before the frame is drawn, so the page does not visibly move (R-01).
      const hold = () => {
        if (window.scrollX !== lock.x || window.scrollY !== lock.y)
          jumpTo(lock.x, lock.y)
      }
      window.addEventListener('scroll', hold)
      lock.stopHolding = () => window.removeEventListener('scroll', hold)
    }
  }

  let released = false
  return ({ restore = true } = {}) => {
    if (released) return
    released = true
    if (--page.locks > 0 || !page.saved) return
    const lock = page.saved
    page.saved = null
    const html = document.documentElement
    const body = document.body
    lock.stopHolding()
    if (lock.pinned) {
      for (const p of BODY_PROPS) body.style[p] = lock.body[p] ?? ''
      // Unpinned, the page is at the top: scroll back unless a router has moved on.
      if (restore) jumpTo(lock.x, lock.y)
    } else if (!restore) {
      jumpTo(0, 0)
    } else if (window.scrollX !== lock.x || window.scrollY !== lock.y) {
      jumpTo(lock.x, lock.y)
    }
    for (const p of HTML_PROPS) html.style[p] = lock.html[p] ?? ''
    delete html.dataset.sfScrollLock
  }
}

/** Whether any lock is held, also by an ejected copy. */
export function isScrollLocked(): boolean {
  return shared().locks > 0
}
