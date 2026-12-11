import { Modal, type DialogCloseReason } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    /** The confirm step's work. The tests replace it with one they finish themselves. */
    sfDemoWork?: () => Promise<void>
  }
}

const work = () =>
  window.sfDemoWork?.() ?? new Promise<void>((done) => setTimeout(done, 2000))

/**
 * Demo and test target (R-81 to R-83): a confirm step like Santana's, controlled by `open`, that
 * nothing closes while its work runs; and React's own `autoFocus`, in the server's HTML and added
 * only when the dialog opens.
 */
export default function ReactConfirmDemo() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [autoOpen, setAutoOpen] = useState(false)
  const [lateOpen, setLateOpen] = useState(false)
  const [iconOpen, setIconOpen] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const record = (next: boolean, reason?: DialogCloseReason) =>
    setLog((lines) => [...lines, reason ? `${next} ${reason}` : String(next)])

  // For the tests: React has hydrated everything here.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  const confirm = async () => {
    setBusy(true)
    await work()
    setBusy(false)
    setOpen(false)
    setLog((lines) => [...lines, 'done'])
  }

  return (
    <section ref={section} className="demo stack" aria-label="React confirm">
      <div className="actions">
        <button
          id="react-open-confirm"
          className="primary"
          onClick={() => setOpen(true)}
        >
          Delete in React
        </button>
        <button id="react-open-autofocus" onClick={() => setAutoOpen(true)}>
          React autoFocus
        </button>
        <button id="react-open-late" onClick={() => setLateOpen(true)}>
          React autoFocus, added on open
        </button>
        <button id="react-open-icon" onClick={() => setIconOpen(true)}>
          React notices
        </button>
      </div>
      <p>
        onOpenChange calls:{' '}
        <output id="react-confirm-log">{log.join(', ') || 'none'}</output>
      </p>

      <Modal
        id="react-confirm"
        title="Delete project?"
        open={open}
        dismissible={!busy}
        closeButton={false}
        onOpenChange={(next, reason) => {
          record(next, reason)
          setOpen(next)
        }}
        footer={
          <>
            <button
              id="react-confirm-delete"
              className="danger"
              data-autofocus=""
              aria-busy={busy ? 'true' : undefined}
              onClick={() => void confirm()}
            >
              {busy ? 'Deleting…' : 'Delete'}
            </button>
            <button
              id="react-confirm-cancel"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
          </>
        }
      >
        <p>This removes the project and its history.</p>
      </Modal>

      <Modal
        id="react-autofocus"
        title="React autoFocus"
        open={autoOpen}
        onOpenChange={setAutoOpen}
      >
        <label>
          Name <input id="react-autofocus-input" autoFocus />
        </label>
      </Modal>

      <Modal
        id="react-late"
        title="React autoFocus, added on open"
        open={lateOpen}
        onOpenChange={setLateOpen}
      >
        {/* Not in the server's HTML: React adds it, and focuses it, before the dialog opens. */}
        {lateOpen ? (
          <label>
            Name <input id="react-late-input" autoFocus />
          </label>
        ) : null}
      </Modal>
      <Modal
        id="react-icon"
        title="Notices"
        icon={
          <span className="bell-tile">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <title>Bell</title>
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
          </span>
        }
        open={iconOpen}
        onOpenChange={setIconOpen}
      >
        <p>Nothing new since Monday.</p>
      </Modal>
    </section>
  )
}
