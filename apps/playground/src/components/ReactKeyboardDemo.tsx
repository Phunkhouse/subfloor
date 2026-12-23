import { Dialog, TextArea, TextField } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

const FIELDS = [
  'Name',
  'Street',
  'Town',
  'Postcode',
  'Country',
  'Phone',
  'Email',
]

/** Test target (R-215): forms in React's dialogs, long enough for a phone's keyboard to cover. */
export default function ReactKeyboardDemo() {
  const [open, setOpen] = useState<'bottom' | 'center' | null>(null)
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} aria-label="React demo">
      {(['bottom', 'center'] as const).map((placement) => (
        <div key={placement}>
          <button
            id={`open-react-${placement}`}
            onClick={() => setOpen(placement)}
          >
            React, {placement}
          </button>
          <Dialog
            id={`react-${placement}`}
            title={`React, ${placement}`}
            placement={placement}
            open={open === placement}
            onOpenChange={(next) => setOpen(next ? placement : null)}
            footer={<button className="sf-button">Save</button>}
          >
            {FIELDS.map((label) => (
              <TextField key={label} label={label} hint="As on your card." />
            ))}
            <TextArea label="Note" />
          </Dialog>
        </div>
      ))}
    </section>
  )
}
