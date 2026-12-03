import { Button, ButtonLink, ButtonLook } from '@subfloor/react'
import { useActionState, useState } from 'react'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Demo and test target: each counter says how often its work ran. */
export default function ReactButtonDemo() {
  const [saving, setSaving] = useState(false)
  const [saves, setSaves] = useState(0)
  const [held, setHeld] = useState(false)
  const [heldPresses, setHeldPresses] = useState(0)
  const [loading, setLoading] = useState(false)
  const [sends, send, sending] = useActionState(async (count: number) => {
    await wait(600)
    return count + 1
  }, 0)

  async function save() {
    setSaving(true)
    setSaves((n) => n + 1)
    await wait(600)
    setSaving(false)
  }

  return (
    <section className="demo stack" aria-label="React demo">
      <div className="actions">
        <Button
          id="react-save"
          variant="primary"
          busy={saving}
          busyLabel="Saving the changes…"
          onClick={() => void save()}
        >
          Save
        </Button>
        <Button
          id="react-held"
          busy={held}
          onClick={() => setHeldPresses((n) => n + 1)}
        >
          Count presses
        </Button>
        <Button
          id="react-hold"
          variant="quiet"
          aria-pressed={held}
          onClick={() => setHeld(!held)}
        >
          Keep it busy
        </Button>
      </div>
      <a id="react-look-row" className="look-row" href="?react-row">
        <span>React row</span>
        <ButtonLook id="react-look" variant="danger" aria-hidden="true">
          Edit the price
        </ButtonLook>
      </a>
      <p>
        Saves: <output id="react-saves">{saves}</output>, presses:{' '}
        <output id="react-held-presses">{heldPresses}</output>
      </p>

      <form action={send} className="actions">
        <input id="react-field" name="note" aria-label="Note" />
        <Button
          id="react-send"
          type="submit"
          busy={sending}
          busyLabel="Sending…"
        >
          Send
        </Button>
      </form>
      <p>
        Sent: <output id="react-sends">{sends}</output>
      </p>

      <div className="actions">
        <ButtonLink
          id="react-link"
          href="#react-link"
          pending={loading}
          onClick={() => setLoading(true)}
        >
          Next page
        </ButtonLink>
      </div>
    </section>
  )
}
