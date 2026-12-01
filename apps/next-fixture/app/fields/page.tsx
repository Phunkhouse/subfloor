import { TextField } from '@subfloor/react'

// Text fields in a server component: a search field with its clear button, and a suffix.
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
      <TextField id="budget" label="Budget" suffix="Kč" short />
    </main>
  )
}
