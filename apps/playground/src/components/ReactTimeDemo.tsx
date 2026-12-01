import { TimeField, Modal } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: controlled, uncontrolled, held by the parent, and in a modal. */
export default function ReactTimeDemo() {
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  const [start, setStart] = useState('14:30')
  const [min, setMin] = useState<string | undefined>()
  const [renders, setRenders] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="demo fields" aria-label="React demo">
      <TimeField
        id="react-start"
        ref={input}
        label="Start"
        hint="When we come."
        className="own-class"
        min={min}
        value={start}
        onChange={(event) => add(`event ${event.target.value}`)}
        onValueChange={(next) => {
          add(`start ${next}`)
          setStart(next)
        }}
      />
      <TimeField
        id="react-free"
        label="Uncontrolled"
        defaultValue="09:05"
        onValueChange={(next) => add(`free ${next}`)}
      />
      <TimeField
        id="react-held"
        label="Held by its parent"
        value="14:30"
        onValueChange={(next) => add(`held ${next}`)}
      />
      <TimeField
        id="react-ignored"
        label="Its parent does not listen"
        value="14:30"
      />
      {/* It shows nothing at first, unlike its value. No one changed it. */}
      <TimeField
        id="react-odd"
        label="Not a time"
        value="soon"
        onValueChange={(next) => add(`odd ${next}`)}
      />
      <div className="actions">
        <button id="react-set" type="button" onClick={() => setStart('16:45')}>
          Set from state
        </button>
        <button id="react-empty" type="button" onClick={() => setStart('')}>
          Empty from state
        </button>
        <button id="react-limit" type="button" onClick={() => setMin('10:00')}>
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
      <Modal id="react-modal" title="A time in a modal">
        <TimeField id="react-in-modal" label="Delivery" />
      </Modal>
    </section>
  )
}
