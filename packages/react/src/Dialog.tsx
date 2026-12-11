'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/dialog.css'
import {
  createDialog,
  type DialogCloseReason,
  type DialogController,
  type ClosedDetail,
} from '@subfloor/core'
import {
  useLayoutEffect,
  useId,
  useReducer,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { given } from './given'

export type DialogPlacement = 'center' | 'start' | 'end' | 'bottom'

export interface DialogProps extends Omit<
  ComponentPropsWithoutRef<'dialog'>,
  'open' | 'title'
> {
  /** The heading; it also names the dialog for assistive technology. */
  title: ReactNode
  /**
   * Your own drawing before the title, such as a bell on a tile (R-170): hidden from screen readers,
   * so the title alone names the dialog; in the title's colour, at the size you draw it.
   */
  icon?: ReactNode
  /** Open state when controlled. Keep the component mounted so it can play its closing transition. */
  open?: boolean
  /** Open state on first render when uncontrolled. */
  defaultOpen?: boolean
  /**
   * Called once when the user opens or closes the dialog (Escape, the backdrop, the close button or
   * a `commandfor` button), never for a change you made through `open`. Set `open` here.
   */
  onOpenChange?: (open: boolean, reason?: DialogCloseReason) => void
  /** `center` is a modal; `start` and `end` are sidepanels; `bottom` is a sheet. */
  placement?: DialogPlacement
  /**
   * Sheets only (`bottom`): `false` turns off swiping it down to close, which is on by default on
   * devices mainly used by touch.
   */
  swipeToClose?: boolean
  footer?: ReactNode
  /**
   * Actions in the header, between the title and the close button (R-94): icon buttons with
   * `className="sf-dialog__action"` and an `aria-label`, or text such as "2 of 5". A touch on them
   * never swipes a sheet.
   */
  headerActions?: ReactNode
  /** Accessible name of the close button. */
  closeLabel?: string
  /**
   * `false` keeps the user from closing it, for example while its action runs: Escape, the
   * backdrop, the close button and a swipe do nothing, and `onOpenChange` is not called. Closing
   * through `open` still works. Needs JavaScript.
   */
  dismissible?: boolean
  /** `false` leaves out the close button; the footer must then have a way to cancel. */
  closeButton?: boolean
  /**
   * Where focus goes once the dialog has closed, instead of the button that opened it: an element,
   * or a function called then (so it can find what the change left, such as the page's heading).
   * `null` or nothing keeps the default, the opener. It must take focus (a heading needs
   * `tabindex="-1"`); if it does not, focus goes back to the opener. It is scrolled into view.
   */
  returnFocus?: HTMLElement | null | (() => HTMLElement | null | undefined)
  /**
   * `false` renders the body and the footer only while the dialog is open or closing, also on the
   * server (R-126), so a closed dialog's text is not in the page and reopening starts fresh. The
   * header stays. Needs JavaScript: opened before React hydrates, its body is empty until then
   * (R-127). `true` by default: closed contents stay in the page, hidden.
   */
  keepMounted?: boolean
}

/**
 * Renders the @subfloor/core dialog markup and hands it to `createDialog`; all behaviour and
 * styling live in the core. The dialog renders closed on the server.
 */
export function Dialog({
  title,
  icon,
  open,
  defaultOpen = false,
  onOpenChange,
  placement = 'center',
  swipeToClose = true,
  footer,
  headerActions,
  closeLabel = 'Close',
  dismissible = true,
  closeButton = true,
  returnFocus,
  keepMounted = true,
  className,
  id,
  children,
  ...rest
}: DialogProps) {
  const autoId = useId()
  const dialogId = id ?? `sf${autoId.replaceAll(':', '')}`
  const titleId = `${dialogId}-title`
  const ref = useRef<HTMLDialogElement>(null)
  const controller = useRef<DialogController | null>(null)
  const [uncontrolled, setUncontrolled] = useState(defaultOpen)
  // Renders this component again when the core changed by itself, so the check below runs even if
  // the parent's `open` ends where it was (SUB-39).
  const [, rendered] = useReducer((n: number) => n + 1, 0)
  const isOpen = open ?? uncontrolled
  // R-126: whether the contents are on the page. From the render that opens it, so they are there
  // when the core opens it and places focus, until the core sends `sf:closed` after the closing.
  const [present, setPresent] = useState(isOpen)
  if (isOpen && !present) setPresent(true)
  const showContents = keepMounted || isOpen || present
  // The state this component last asked the core for: its echo is not the user's change.
  const wanted = useRef(false)
  const mounted = useRef(false)
  const reportedEarly = useRef(false)
  const latestOnOpenChange = useRef(onOpenChange)
  const latestReturnFocus = useRef(returnFocus)
  // Layout effects, not effects: they run in the same commit as the render. A passive effect runs
  // later, so a dialog the user opened and closed in between got an effect for the old state,
  // which reopened it (R-04). React 19 runs them on the client only, without a server warning.
  useLayoutEffect(() => {
    latestOnOpenChange.current = onOpenChange
    latestReturnFocus.current = returnFocus
  })

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    mounted.current = true
    const created = createDialog(element)
    controller.current = created
    const onChange = (
      event: CustomEvent<{ open: boolean; reason?: DialogCloseReason }>,
    ) => {
      if (event.detail.open === wanted.current) return
      wanted.current = event.detail.open
      setUncontrolled(event.detail.open)
      rendered()
      latestOnOpenChange.current?.(event.detail.open, event.detail.reason)
    }
    element.addEventListener('sf:open-change', onChange)
    // R-85: the core asks once the page can take focus again.
    const onClosed = (event: CustomEvent<ClosedDetail>) => {
      // R-126: it has left the page; its contents go, unless it was opened again meanwhile.
      if (controller.current?.state !== 'open') setPresent(false)
      // R-92: a sidepanel beside the page that focus had left takes no focus back.
      if (!event.detail.restoresFocus) return
      const choice = latestReturnFocus.current
      const target = typeof choice === 'function' ? choice() : choice
      if (!target?.isConnected) return
      // Scrolled into view if need be: the page chose it. Only if it took focus (a heading needs
      // `tabindex="-1"`) is the core kept from giving focus back to the opener.
      target.focus()
      if (document.activeElement === target) event.preventDefault()
    }
    element.addEventListener('sf:closed', onClosed)
    return () => {
      controller.current = null
      wanted.current = false
      mounted.current = false
      // Strict Mode cleans up and sets up again at once; destroying in between would close what
      // the user opened before React hydrated. Destroy only if it stays unmounted. The listeners
      // stay until then: removed while open, the core sends `sf:closed`, and `returnFocus` acts
      // on it (R-97).
      queueMicrotask(() => {
        if (!mounted.current) {
          created.destroy()
          reportedEarly.current = false
        }
        element.removeEventListener('sf:open-change', onChange)
        element.removeEventListener('sf:closed', onClosed)
      })
    }
  }, [])

  // After every render, not only when `open` changes: a parent that sets `open` to false on Escape
  // and to true again at once has `open` true in both renders, while the core has closed. Comparing
  // with what was last asked of the core opens it again (SUB-39).
  useLayoutEffect(() => {
    const current = controller.current
    if (!current || wanted.current === isOpen) return
    wanted.current = isOpen
    if (isOpen) current.open()
    else void current.close('api')
  })

  // Opened before React hydrated, by the browser or the core's script: the user's change, reported
  // now (R-04). After the effect above, which would take `open={false}` for a wish to close it.
  useLayoutEffect(() => {
    if (controller.current?.state !== 'open' || wanted.current) return
    wanted.current = true
    if (reportedEarly.current) return // Strict Mode runs this twice.
    reportedEarly.current = true
    setUncontrolled(true)
    latestOnOpenChange.current?.(true)
  }, [])

  return (
    <dialog
      {...rest}
      ref={ref}
      id={dialogId}
      className={className ? `sf-dialog ${className}` : 'sf-dialog'}
      data-sf-dialog=""
      data-placement={placement}
      data-swipe={swipeToClose ? undefined : 'off'}
      data-dismiss={dismissible ? undefined : 'off'}
      aria-labelledby={titleId}
    >
      <header className="sf-dialog__header">
        <h2 id={titleId} className="sf-dialog__title">
          {given(icon) && (
            <span className="sf-dialog__icon" aria-hidden="true">
              {icon}
            </span>
          )}
          {title}
        </h2>
        {headerActions ? (
          <div className="sf-dialog__actions">{headerActions}</div>
        ) : null}
        {closeButton ? (
          <form method="dialog" className="sf-dialog__close-form">
            <button
              className="sf-dialog__close"
              value="close"
              aria-label={closeLabel}
              // The same as the core sets; rendered too, so it is right before the script runs
              // and on a close button added while closing is blocked (R-82).
              aria-disabled={dismissible ? undefined : 'true'}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M6 6l12 12M18 6 6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            </button>
          </form>
        ) : null}
      </header>
      <div className="sf-dialog__body">{showContents ? children : null}</div>
      {footer && showContents ? (
        <footer className="sf-dialog__footer">{footer}</footer>
      ) : null}
    </dialog>
  )
}

/** A centred modal dialog. */
export function Modal(props: Omit<DialogProps, 'placement' | 'swipeToClose'>) {
  return <Dialog {...props} placement="center" />
}

/**
 * A sidepanel along an edge (`end` by default), or a bottom sheet with `placement="bottom"`; with
 * `inlineAt`, beside the page's content where that query matches.
 */
export function Sidepanel({
  placement = 'end',
  inlineAt,
  ...props
}: SidepanelProps) {
  return <Dialog {...props} placement={placement} data-inline-at={inlineAt} />
}

export interface SidepanelProps extends Omit<DialogProps, 'placement'> {
  placement?: 'start' | 'end' | 'bottom'
  /**
   * A media query, e.g. `(min-width: 768px)`: where it matches, it opens beside the page's content,
   * in its place in your layout (not modal, the page stays usable). Elsewhere, and before the
   * script runs, in its `placement` (R-90).
   */
  inlineAt?: string
}
