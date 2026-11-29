import { Menu, Popover, Select, TextArea, TextField } from '@subfloor/react'
import { useRef, useState } from 'react'

/** Demo and test target: an error that appears later, refs to the controls, and the caret. */
export default function ReactFieldsDemo() {
  const [size, setSize] = useState('')
  const [checked, setChecked] = useState(false)
  const select = useRef<HTMLSelectElement>(null)
  const missing = checked && size === ''

  return (
    <section className="demo fields" aria-label="React demo">
      <Select
        id="react-size"
        ref={select}
        label="Size"
        hint="Pick one to continue."
        error={missing ? 'Choose a size.' : undefined}
        value={size}
        onChange={(event) => setSize(event.target.value)}
        options={[
          { value: '', label: 'Choose…' },
          { value: 's', label: 'Small' },
          { value: 'l', label: 'Large' },
        ]}
      />
      <TextField id="react-name" label="Name" autoComplete="name" />
      <TextArea id="react-note" label="Note" rows={3} />
      <button
        id="react-check"
        type="button"
        className="primary"
        onClick={() => {
          setChecked(true)
          if (size === '') select.current?.focus()
        }}
      >
        Check
      </button>
      <p>
        Size: <output id="react-size-value">{size || 'none'}</output>
      </p>
      <Menu
        id="react-caret-menu"
        label="Actions"
        menuLabel="Actions"
        caret
        items={[{ label: 'Edit' }]}
      />
      <Popover id="react-caret-popover" label="Filters" caret>
        <p style={{ margin: '0.5rem' }}>With a caret on its button.</p>
      </Popover>
    </section>
  )
}
