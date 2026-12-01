import { DateField } from '@subfloor/react'

// A date field in a server component: its own styles, with those of the field, popover and dialog
// that its calendar uses.
export default function DatePage() {
  return (
    <main>
      <DateField id="until" label="Valid until" defaultValue="2026-11-30" />
    </main>
  )
}
