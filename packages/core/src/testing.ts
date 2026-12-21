/**
 * For test setups only, not for pages (R-133, D-34). happy-dom ignores CSS inside `@layer`, where
 * all of Subfloor's is, and jsdom applies little CSS at all. A Subfloor button always holds its
 * label and its busy words, so it never changes width, and its CSS hides the one that is not its
 * name. Without that CSS a component test names a button by both ("Save Saving…"). These are the
 * rules from `button.css` that decide the name, outside a layer; `test/test-styles.test.ts` fails
 * when they drift apart. One selector differs on purpose: happy-dom 21 matches a relative
 * `:has(> .sf-button__busy > .sf-button__busy-label)` by its first step alone, so a busy button
 * without busy words would lose its name. The adapters render the busy label only inside
 * `.sf-button__busy`, so `:has(.sf-button__busy-label)` picks the same buttons.
 */
export const testStyles = `.sf-button > .sf-button__busy { visibility: hidden; }
.sf-button:is([aria-busy='true'], :has([data-sf-pending])) > .sf-button__busy { visibility: visible; }
.sf-button:is([aria-busy='true'], :has([data-sf-pending])):has(.sf-button__busy-label) > .sf-button__label { visibility: hidden; }
`

/**
 * Adds `testStyles` to a test document's head, once, and returns the style element. Call it in the
 * test setup file (`setupFiles` in Vitest) after the DOM environment exists.
 */
export function addTestStyles(
  target: Document = globalThis.document,
): HTMLStyleElement {
  const existing = target.head.querySelector<HTMLStyleElement>(
    'style[data-sf-test-styles]',
  )
  if (existing) return existing
  const style = target.createElement('style')
  style.dataset.sfTestStyles = ''
  style.textContent = testStyles
  target.head.append(style)
  return style
}

/** What `addTestStandIns` may add; it returns the ones the test DOM lacked. */
export type TestStandIn =
  | 'matchMedia'
  | 'HTMLDialogElement.showModal'
  | 'HTMLDialogElement.show'
  | 'HTMLDialogElement.close'
  | 'HTMLDialogElement.returnValue'
  | 'ResizeObserver'
  | 'Element.checkVisibility'
  | 'Element.scrollIntoView'

/**
 * For test setups only, not for pages (R-171). jsdom has none of the browser APIs below, and each
 * project wrote its own stand-ins; this adds the ones the kit calls, only where the test DOM lacks
 * them (happy-dom has them all), so a second call or a newer jsdom changes nothing. Call it in the
 * test setup file (`setupFiles` in Vitest) after the DOM environment exists. Nothing is laid out
 * in a test DOM, so they report what an empty, wide, mouse-driven page would:
 *
 * - `matchMedia`: no query matches, and none ever changes (a sidepanel's `inlineAt`, a sheet's
 *   phone width, a picker's coarse pointer). To test a change, install your own `matchMedia`
 *   first; this then leaves it in place. jsdom has its own since 31.1.0, which answers for a
 *   window 1024px wide, so a query such as `(min-width: 60rem)` matches there.
 * - The dialog's `showModal()`, `show()`, `close(value)` and `returnValue`: they set or remove
 *   `open`, keep the value and fire `close`, so `createDialog`, Modal, Sidepanel, Sheet and Mobile nav open
 *   and close. No top layer, no `inert` page and no Escape: test those in a browser. The `close`
 *   event comes a timer later: under fake timers, advance them before waiting for it (a
 *   controller's `close()` does not wait for it).
 * - `ResizeObserver`: observes and never reports (ScrollRow, Segmented's current choice).
 * - `checkVisibility()`: every element counts as visible (ScrollRow's Tab stop).
 * - `scrollIntoView()`: does nothing (keeping focus clear of a sticky bar, the time lists).
 *
 * Not the popover API: a stand-in could not make `:popover-open` match. A closed Menu's or
 * Popover's items are in the page and hidden, so find them with `{ hidden: true }`; test opening,
 * keys and closing in a browser.
 */
export function addTestStandIns(
  target: Window & typeof globalThis = globalThis.window,
): TestStandIn[] {
  const added: TestStandIn[] = []
  if (typeof target.matchMedia !== 'function') {
    target.matchMedia = (query: string): MediaQueryList => {
      const list = new target.EventTarget() as MediaQueryList
      return Object.assign(list, {
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
      })
    }
    added.push('matchMedia')
  }
  const dialog = target.HTMLDialogElement?.prototype
  if (dialog) {
    if (!('returnValue' in dialog)) {
      const values = new WeakMap<HTMLDialogElement, string>()
      Object.defineProperty(dialog, 'returnValue', {
        configurable: true,
        get(this: HTMLDialogElement) {
          return values.get(this) ?? ''
        },
        set(this: HTMLDialogElement, value: string) {
          values.set(this, String(value))
        },
      })
      added.push('HTMLDialogElement.returnValue')
    }
    if (typeof dialog.showModal !== 'function') {
      dialog.showModal = function (this: HTMLDialogElement) {
        if (!this.isConnected)
          throw new target.DOMException(
            'The dialog is not in a document.',
            'InvalidStateError',
          )
        this.setAttribute('open', '')
      }
      added.push('HTMLDialogElement.showModal')
    }
    if (typeof dialog.show !== 'function') {
      dialog.show = function (this: HTMLDialogElement) {
        this.setAttribute('open', '')
      }
      added.push('HTMLDialogElement.show')
    }
    if (typeof dialog.close !== 'function') {
      dialog.close = function (this: HTMLDialogElement, value?: string) {
        if (!this.hasAttribute('open')) return
        if (value !== undefined) this.returnValue = value
        this.removeAttribute('open')
        // A task later, as in a browser.
        target.setTimeout(() => this.dispatchEvent(new target.Event('close')))
      }
      added.push('HTMLDialogElement.close')
    }
  }
  if (typeof target.ResizeObserver !== 'function') {
    target.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    added.push('ResizeObserver')
  }
  const element = target.Element.prototype
  if (typeof element.checkVisibility !== 'function') {
    element.checkVisibility = () => true
    added.push('Element.checkVisibility')
  }
  if (typeof element.scrollIntoView !== 'function') {
    element.scrollIntoView = () => {}
    added.push('Element.scrollIntoView')
  }
  return added
}
