import { Snackbar, type SnackbarCloseReason } from '@subfloor/react'
import { useState } from 'react'

/** Demo and test target: one React snackbar at a time; the log shows every onClose call. */
export default function ReactSnackbarDemo() {
  const [snackbar, setSnackbar] = useState<{ id: number; text: string } | null>(
    null,
  )
  const [log, setLog] = useState<string[]>([])
  const show = (text: string) =>
    setSnackbar((t) => ({ id: (t?.id ?? 0) + 1, text }))

  return (
    <>
      <section className="demo" aria-label="React demo">
        <button
          id="react-snackbar"
          className="primary"
          onClick={() => show('Saved from React')}
        >
          React snackbar
        </button>
        <button id="react-snackbar-again" onClick={() => show('Saved again')}>
          Another React snackbar
        </button>
      </section>
      <p>
        onClose:{' '}
        <output id="react-snackbar-log">{log.join(', ') || 'none'}</output>
      </p>
      {snackbar && (
        <Snackbar
          key={snackbar.id}
          timeout={1500}
          onClose={(reason: SnackbarCloseReason) => {
            setLog((lines) => [...lines, reason])
            setSnackbar(null)
          }}
        >
          {snackbar.text}
        </Snackbar>
      )}
    </>
  )
}
