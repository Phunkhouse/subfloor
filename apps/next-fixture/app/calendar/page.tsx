import type { CSSProperties } from 'react'
import { Calendar } from '@subfloor/react'

// A Calendar in a server component (R-173 to R-176): its own styles, with those of the native
// fields it shows without the script. Also closed days and words on a day (R-179), and a chosen
// day that is closed now (R-180).
const days = {
  '2026-12-14': { over: 'first', note: 'by 14:00' },
  '2026-12-19': { closed: true, note: 'no delivery' },
}

// A delivery day in Czech (SUB-101): a tag too long to sit beside its number, a word under one.
const czech = {
  '2027-03-15': { over: 'nejdřív', note: 'do 14:00' },
  '2027-03-17': { closed: true, note: 'nevozíme' },
}
const tokens = {
  '--sf-calendar-day-border-color': 'rgb(1, 2, 3)',
  '--sf-calendar-day-bg': 'rgb(4, 5, 6)',
} as CSSProperties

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
      <Calendar
        id="delivery"
        aria-label="Delivery day"
        name="delivery"
        min="2026-12-14"
        max="2026-12-31"
        days={days}
        defaultValue="2026-12-19"
      />
      {/* Two weeks, working days only (R-182, R-183). */}
      <Calendar
        id="weeks"
        aria-label="Appointment"
        name="appointment"
        weeks={2}
        weekdays={[1, 2, 3, 4, 5]}
        weekStart={1}
      />
      {/* Two months, one range across them (R-185). */}
      <Calendar
        id="two"
        aria-label="Your stay, two months"
        mode="range"
        months={2}
        defaultValue={{ start: '2026-12-28', end: '2027-01-03' }}
      />
      {/* The page says the days and clears them itself (R-184). */}
      <Calendar
        id="own"
        aria-label="Your dates"
        mode="range"
        startName="own-from"
        endName="own-to"
        defaultValue={{ start: '2026-12-17', end: '2026-12-20' }}
        status={false}
        clear={false}
      />
      {/* Its days drawn as buttons, no Today, and a title that names the month (SUB-101). */}
      <div lang="cs" style={tokens}>
        <Calendar
          id="delivery-cs"
          aria-label="Den doručení"
          name="delivery-cs"
          min="2027-03-15"
          max="2027-04-30"
          weeks={2}
          weekdays={[1, 2, 3, 4, 5]}
          weekStart={1}
          days={czech}
          today={false}
        />
      </div>
    </main>
  )
}
