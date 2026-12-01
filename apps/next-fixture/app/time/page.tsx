import { TimeField } from '@subfloor/react'

// A time field in a server component: its own styles, with those of the field, popover and dialog
// that its lists use.
export default function TimePage() {
  return (
    <main>
      <TimeField id="start" label="Start" defaultValue="14:30" />
    </main>
  )
}
