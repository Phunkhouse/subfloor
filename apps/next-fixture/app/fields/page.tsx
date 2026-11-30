import { TextField } from '@subfloor/react'

// Text fields in a server component: a search field with its clear button, a date and a suffix.
export default function Fields() {
  return (
    <main>
      <TextField
        id="search"
        type="search"
        label="Search"
        hideLabel
        defaultValue="carrots"
      />
      <TextField id="date" type="date" label="Date" defaultValue="2026-11-30" />
      <TextField id="budget" label="Budget" suffix="Kč" short />
    </main>
  )
}
