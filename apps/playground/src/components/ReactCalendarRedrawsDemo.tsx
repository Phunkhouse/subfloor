import { Calendar, type DayRange } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Test target (R-212): two months, a range held by a parent that also renders for other reasons. */
export default function ReactCalendarRedrawsDemo() {
  const [renders, setRenders] = useState(0)
  const [stay, setStay] = useState<DayRange>({
    start: '2026-12-10',
    end: '2026-12-10',
  })
  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section aria-label="React" ref={section}>
      <button
        id="render"
        type="button"
        onClick={() => setRenders((count) => count + 1)}
      >
        Render the parent
      </button>
      <output id="renders">{renders}</output>
      <Calendar
        id="redraws"
        aria-label="Your stay"
        mode="range"
        months={2}
        value={stay}
        onValueChange={setStay}
      />
    </section>
  )
}
