import { Button, ButtonLink, ButtonLook, Count } from '@subfloor/react'
import { useActionState, useState } from 'react'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Demo and test target: each counter says how often its work ran. */
export default function ReactButtonDemo() {
  const [saving, setSaving] = useState(false)
  const [saves, setSaves] = useState(0)
  const [held, setHeld] = useState(false)
  const [heldPresses, setHeldPresses] = useState(0)
  const [loading, setLoading] = useState(false)
  const [unread, setUnread] = useState(2)
  const [film, setFilm] = useState('Nosferatu')
  const [signingOut, setSigningOut] = useState(false)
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

      <div className="actions state-colours">
        <Button id="react-states">Own hover</Button>
        <Button id="react-states-primary" variant="primary">
          Own hover, primary
        </Button>
      </div>

      <p className="text-sentence">
        Not you?{' '}
        <Button
          id="react-text"
          variant="text"
          busy={signingOut}
          busyLabel="Signing out…"
          onClick={async () => {
            setSigningOut(true)
            await wait(600)
            setSigningOut(false)
          }}
        >
          Sign out
        </Button>{' '}
        and sign in again.
      </p>

      <ul className="current-list" aria-label="Films">
        {['Nosferatu', 'Metropolis'].map((name) => (
          <li key={name}>
            <Button
              id={`react-current-${name.toLowerCase()}`}
              variant="quiet"
              aria-current={name === film ? 'true' : undefined}
              onClick={() => setFilm(name)}
            >
              {name}
            </Button>
          </li>
        ))}
      </ul>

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

      <div className="actions">
        <Button
          id="react-badge"
          iconOnly
          aria-label="Notices"
          // `unread && …`: at 0 it draws no ringed zero (R-136).
          badge={
            unread && (
              <Count tone="problem" strong label="new">
                {unread}
              </Count>
            )
          }
          onClick={() => setUnread((n) => Math.max(0, n - 1))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </Button>
        <ButtonLink
          id="react-badge-link"
          iconOnly
          aria-label="Cart"
          href="#react-badge-link"
          aria-describedby="react-badge-note"
          badge={
            <Count strong label="in the cart">
              12
            </Count>
          }
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M3 4h2l2 11h11l2-8H6M9 20h.01M17 20h.01"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </ButtonLink>
        <span id="react-badge-note">Press the bell to read a notice.</span>
      </div>
    </section>
  )
}
