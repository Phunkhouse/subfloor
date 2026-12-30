import { FileField } from '@subfloor/react'

// A file field in a server component: its styles, the kit's words from the server, and its script.
export default function File() {
  return (
    <main>
      <FileField
        id="file"
        label="Document"
        hint="A PDF."
        lead={<svg viewBox="0 0 10 10" width="24" height="24" />}
      />
    </main>
  )
}
