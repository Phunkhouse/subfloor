import { Snackbar, type SnackbarCloseReason } from '@subfloor/react'
import { useState } from 'react'

/** Demo and test target: one React snackbar at a time; the log shows every onClose call. */
export default function ReactSnackbarDemo() {
  const [snackbar, setSnackbar] = useState<{ id: number; text: string } | null>(
    null,
  )
  const [log, setLog] = useState<string[]>([])
  // SUB-44: an undo that says what it did, in the same snackbar.
  const [cart, setCart] = useState<'removed' | 'back' | null>(null)
  const [stays, setStays] = useState(false)
  const [renders, setRenders] = useState(0)
  // R-101: Undo is disabled until the save is done ("Saved" says so here).
  const [saving, setSaving] = useState<'saving' | 'saved' | null>(null)
  const [savingLog, setSavingLog] = useState<string[]>([])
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
        <button id="react-snackbar-hide" onClick={() => setSnackbar(null)}>
          Take it away
        </button>
        <button id="react-snackbar-stays" onClick={() => setStays(true)}>
          React, stays until closed
        </button>
        <button id="react-snackbar-cart" onClick={() => setCart('removed')}>
          Remove from the cart
        </button>
        <button id="react-snackbar-saving" onClick={() => setSaving('saving')}>
          Save, Undo when saved
        </button>
        <button
          id="react-snackbar-saved"
          onClick={() => setSaving((now) => (now ? 'saved' : now))}
        >
          Saved
        </button>
        {/* For the tests: renders the snackbar again with the same words. */}
        <button
          id="react-snackbar-render"
          onClick={() => setRenders((n) => n + 1)}
        >
          Render again ({renders})
        </button>
      </section>
      <p>
        onClose:{' '}
        <output id="react-snackbar-log">{log.join(', ') || 'none'}</output>.
        Save:{' '}
        <output id="react-saving-log">{savingLog.join(', ') || 'none'}</output>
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
      {stays && (
        <Snackbar timeout={Infinity} onClose={() => setStays(false)}>
          Saved from React. Close this when you are ready.
        </Snackbar>
      )}
      {saving && (
        <Snackbar
          timeout={Infinity}
          action={{
            label: 'Undo',
            onClick: () => setSavingLog((lines) => [...lines, 'undone']),
            then: 'close',
            disabled: saving === 'saving',
          }}
          onClose={(reason: SnackbarCloseReason) => {
            setSavingLog((lines) => [...lines, reason])
            setSaving(null)
          }}
        >
          {saving === 'saving' ? 'Saving…' : 'Saved.'}
        </Snackbar>
      )}
      {cart && (
        <Snackbar
          timeout={60000}
          action={{
            label: 'Undo',
            onClick: () => setCart('back'),
            then: 'stay',
          }}
          onClose={() => setCart(null)}
        >
          {cart === 'removed'
            ? 'Carrot: removed from the cart.'
            : 'Back in the cart.'}
        </Snackbar>
      )}
    </>
  )
}
