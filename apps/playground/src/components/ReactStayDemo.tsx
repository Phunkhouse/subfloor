import { Calendar, DateField, TimeField } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Test target (R-210): an island that stays while Astro changes the page around it. */
export default function ReactStayDemo() {
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  const [renders, setRenders] = useState(0)
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="fields" aria-label="React island">
      <DateField
        id="stay-date"
        label="React date"
        defaultValue="2026-12-10"
        onValueChange={(next) => add(`date ${next}`)}
      />
      <TimeField
        id="stay-time"
        label="React time"
        defaultValue="10:30"
        onValueChange={(next) => add(`time ${next}`)}
      />
      <Calendar
        id="stay-calendar"
        aria-label="React days"
        defaultValue="2026-12-10"
        onValueChange={(next) => add(`day ${next}`)}
      />
      <button id="stay-render" onClick={() => setRenders((n) => n + 1)}>
        Render again (<output id="stay-renders">{renders}</output>)
      </button>
      <output id="stay-log">{log.join(', ') || 'none'}</output>
    </section>
  )
}
