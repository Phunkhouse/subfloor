'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/snackbar.css'
import {
  createSnackbar,
  snackbarElement,
  type SnackbarAction,
  type SnackbarCloseReason,
  type SnackbarController,
  type SnackbarOptions,
  type SnackbarTone,
} from '@subfloor/core'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export interface SnackbarProps {
  /** `done` (default), `info` or `problem` (stays until closed). */
  tone?: SnackbarTone
  /**
   * Milliseconds before a `done` or `info` snackbar closes itself. Default 6000. `Infinity` (or `0`)
   * keeps it until it is closed, for users who need time.
   */
  timeout?: number
  /** One text button beside the message, such as Undo. */
  action?: SnackbarAction
  /**
   * Called when the snackbar closed by itself or by the user (`timeout`, `button`, `escape`, `action` for an action with `then: 'close'`) or was
   * replaced by a snackbar shown elsewhere (`replaced`); not when you unmount it or render a new
   * `key` here (that unmounts the old one first). Stop rendering it here.
   */
  onClose?: (reason: SnackbarCloseReason) => void
  /** Accessible name of the close button. */
  closeLabel?: string
  children: ReactNode
}

/**
 * A snackbar: render at most one; a new `key` replaces it. The core builds the element, places it
 * (inside an open modal dialog when there is one) and owns the timing and closing; this renders
 * the children into its message through a portal, so the core can move it without React noticing.
 * Options are read when it mounts, except `action.disabled`, which follows the prop (R-101).
 */
export function Snackbar({
  tone = 'done',
  timeout,
  action,
  onClose,
  closeLabel,
  children,
}: SnackbarProps) {
  const [message, setMessage] = useState<HTMLElement | null>(null)
  const latestOnClose = useRef(onClose)
  const latestAction = useRef(action)
  const controller = useRef<SnackbarController | null>(null)
  useLayoutEffect(() => {
    latestOnClose.current = onClose
    latestAction.current = action
  })

  useLayoutEffect(() => {
    const forward = action
      ? {
          label: action.label,
          onClick: () => latestAction.current?.onClick(),
          ...(action.then ? { then: action.then } : {}),
          ...(action.disabled ? { disabled: true } : {}),
        }
      : undefined
    const options: SnackbarOptions = { tone }
    if (forward) options.action = forward
    if (closeLabel !== undefined) options.closeLabel = closeLabel
    if (timeout !== undefined) options.timeout = timeout
    const element = snackbarElement(options)
    const snackbar = createSnackbar(element, options)
    const onSnackbarClose = (event: Event) => {
      const { reason } = (event as CustomEvent<{ reason: SnackbarCloseReason }>)
        .detail
      if (reason !== 'api') latestOnClose.current?.(reason)
    }
    element.addEventListener('sf:snackbar-close', onSnackbarClose)
    // The element exists only now, created by the core outside React (it moves it into an open
    // dialog): keep its message node so the children can be portalled into it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessage(snackbar.message)
    controller.current = snackbar
    return () => {
      controller.current = null
      element.removeEventListener('sf:snackbar-close', onSnackbarClose)
      void snackbar.close('api')
      setMessage(null)
    }
    // Options are read once; render a new `key` to change them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // `action.disabled` follows the prop on the snackbar already shown (R-101): it keeps focus.
  const actionDisabled = !!action?.disabled
  useLayoutEffect(() => {
    controller.current?.setActionDisabled(actionDisabled)
  }, [actionDisabled])

  return message ? createPortal(children, message) : null
}
