import { DateField, Modal } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: controlled, uncontrolled, held by the parent, and in a modal. */
export default function ReactDateDemo() {
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  const [until, setUntil] = useState('2026-11-30')
  const [min, setMin] = useState<string | undefined>()
  const [renders, setRenders] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="demo fields" aria-label="React demo">
      <DateField
        id="react-until"
        ref={input}
        label="Valid until"
        hint="The last day it counts."
        className="own-class"
        min={min}
        value={until}
        onChange={(event) => add(`event ${event.target.value}`)}
        onValueChange={(next) => {
          add(`until ${next}`)
          setUntil(next)
        }}
      />
      <DateField
        id="react-free"
        label="Uncontrolled"
        defaultValue="2026-12-24"
        onValueChange={(next) => add(`free ${next}`)}
      />
      <DateField
        id="react-held"
        label="Held by its parent"
        value="2026-11-30"
        onValueChange={(next) => add(`held ${next}`)}
      />
      <DateField
        id="react-ignored"
        label="Its parent does not listen"
        value="2026-11-30"
      />
      <div className="actions">
        <button
          id="react-set"
          type="button"
          onClick={() => setUntil('2027-01-15')}
        >
          Set from state
        </button>
        <button id="react-empty" type="button" onClick={() => setUntil('')}>
          Empty from state
        </button>
        <button
          id="react-limit"
          type="button"
          onClick={() => setMin('2026-12-10')}
        >
          Set a limit
        </button>
        <button
          id="react-focus"
          type="button"
          onClick={() => input.current?.focus()}
        >
          Focus by ref
        </button>
        <button
          id="react-render"
          type="button"
          onClick={() => setRenders((n) => n + 1)}
        >
          Render again (<output id="react-renders">{renders}</output>)
        </button>
        <button
          id="react-open-modal"
          type="button"
          command="show-modal"
          commandfor="react-modal"
        >
          Open in a modal
        </button>
      </div>
      <p>
        Changes: <output id="react-log">{log.join(', ') || 'none'}</output>
      </p>
      <Modal id="react-modal" title="A date in a modal">
        <DateField id="react-in-modal" label="Delivery" />
      </Modal>
    </section>
  )
}
