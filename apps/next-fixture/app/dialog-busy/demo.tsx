'use client'

import { Modal } from '@subfloor/react'
import { useState } from 'react'

declare global {
  interface Window {
    /** The confirm's work; the test finishes it with `finish()`. */
    finish?: () => void
  }
}

/** Controlled by `open`; nothing the user does closes it while the work runs. */
export function ConfirmDemo() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [calls, setCalls] = useState<string[]>([])

  const confirm = async () => {
    setBusy(true)
    await new Promise<void>((done) => (window.finish = done))
    setBusy(false)
    setOpen(false)
  }

  return (
    <>
      <button id="open" onClick={() => setOpen(true)}>
        Delete
      </button>
      <output id="calls">{calls.join(', ') || 'none'}</output>
      <output id="state">{open ? 'open' : 'closed'}</output>
      <Modal
        id="confirm"
        title="Delete project?"
        open={open}
        dismissible={!busy}
        closeButton={false}
        onOpenChange={(next, reason) => {
          setCalls((list) => [...list, `${next} ${reason ?? ''}`.trim()])
          setOpen(next)
        }}
        footer={
          <>
            <button
              id="confirm-delete"
              data-autofocus=""
              aria-busy={busy ? 'true' : undefined}
              onClick={() => void confirm()}
            >
              Delete
            </button>
            <button
              id="confirm-cancel"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
          </>
        }
      >
        <p>This removes the project.</p>
      </Modal>
    </>
  )
}
