import { Calendar, type DayRange } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: a controlled range, one day uncontrolled, and a range held by the parent. */
export default function ReactCalendarDemo() {
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  const [stay, setStay] = useState<DayRange>({
    start: '2026-12-12',
    end: '2026-12-18',
  })
  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="demo calendars" aria-label="React demo">
      <Calendar
        id="react-stay"
        aria-label="Your stay"
        mode="range"
        maxSpan={14}
        value={stay}
        onValueChange={(next) => {
          add(`stay ${next.start}/${next.end}`)
          setStay(next)
        }}
      />
      <Calendar
        id="react-day"
        aria-label="A day"
        defaultValue="2026-11-30"
        onValueChange={(next) => add(`day ${next}`)}
      />
      <Calendar
        id="react-held"
        aria-label="Held by its parent"
        mode="range"
        value={{ start: '2026-11-20', end: '2026-11-22' }}
        onValueChange={(next) => add(`held ${next.start}/${next.end}`)}
      />
      <div className="actions">
        <button
          id="react-set"
          type="button"
          onClick={() => setStay({ start: '2027-01-04', end: '2027-01-08' })}
        >
          Set from state
        </button>
      </div>
      <p>
        Changes: <output id="react-log">{log.join(', ') || 'none'}</output>
      </p>
    </section>
  )
}
