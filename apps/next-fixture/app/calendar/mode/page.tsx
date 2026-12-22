'use client'

import { useEffect, useRef, useState } from 'react'
import { Calendar } from '@subfloor/react'

// R-211: one Calendar that a filter changes from a day to a range and back.
export default function CalendarModePage() {
  const [range, setRange] = useState(false)
  const [log, setLog] = useState<string[]>([])
  // Not by state, which would render it all again.
  const main = useRef<HTMLElement>(null)
  useEffect(() => main.current?.setAttribute('data-ready', ''), [])
  const add = (value: unknown) =>
    setLog((lines) => [...lines, JSON.stringify(value)])
  return (
    <main ref={main}>
      <form id="filter">
        <button type="button" id="switch" onClick={() => setRange(!range)}>
          {range ? 'One day' : 'A range'}
        </button>
        {range ? (
          <Calendar
            id="when"
            aria-label="When"
            mode="range"
            startName="from"
            endName="to"
            defaultValue={{ start: '2026-12-12', end: '2026-12-14' }}
            onValueChange={add}
          />
        ) : (
          <Calendar
            id="when"
            aria-label="When"
            name="day"
            defaultValue="2026-12-10"
            onValueChange={add}
          />
        )}
        <button type="reset">Reset</button>
      </form>
      <output id="log">{log.join(' ')}</output>
    </main>
  )
}
