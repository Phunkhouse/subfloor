import { Select } from '@subfloor/react'

// A server component that renders only the Select: the field's, the select's and the caret's
// styles must come, and no other component's.
export default function SelectOnly() {
  return (
    <main>
      <Select label="Size" options={[{ value: 's', label: 'Small' }]} />
    </main>
  )
}
