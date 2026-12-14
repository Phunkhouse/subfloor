import { Calendar } from '@subfloor/react'

// A Calendar in a server component (R-173 to R-176): its own styles, with those of the native
// fields it shows without the script.
export default function CalendarPage() {
  return (
    <main>
      <Calendar
        id="stay"
        aria-label="Your stay"
        mode="range"
        startName="from"
        endName="to"
        defaultValue={{ start: '2026-12-12', end: '2026-12-18' }}
      />
    </main>
  )
}
