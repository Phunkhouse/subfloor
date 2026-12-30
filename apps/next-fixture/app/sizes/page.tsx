import type { CSSProperties } from 'react'
import { Button, Select, TextField } from '@subfloor/react'

const sizes = {
  '--sf-button-height': '60px',
  '--sf-button-font-size': '20px',
  '--sf-field-height': '56px',
  '--sf-field-label-font-size': '20px',
  '--sf-field-label-weight': '400',
  '--sf-field-label-color': 'rgb(82, 82, 91)',
  lineHeight: 1.5,
} as CSSProperties

// A project's own sizes of buttons, fields and labels (R-222), beside a field without them.
export default function Sizes() {
  return (
    <main>
      <TextField id="unsized" label="Unsized" />
      <div style={sizes}>
        <TextField id="sized" label="Sized" />
        <Select id="sized-inline" label="Sort" inlineLabel>
          <option>Newest</option>
        </Select>
        <Button id="sized-button">Send</Button>
      </div>
    </main>
  )
}
