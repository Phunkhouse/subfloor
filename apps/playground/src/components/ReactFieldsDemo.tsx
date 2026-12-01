import { Menu, Popover, Select, TextArea, TextField } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: an error that appears later, refs to the controls, and the caret. */
export default function ReactFieldsDemo() {
  const [size, setSize] = useState('')
  const [checked, setChecked] = useState(false)
  const select = useRef<HTMLSelectElement>(null)
  const missing = checked && size === ''
  const [query, setQuery] = useState('')
  const [note, setNote] = useState('')
  const [unit, setUnit] = useState('kg')
  const [renders, setRenders] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  // For the tests: React has hydrated everything here, and all its layout effects have run.
  // Not by state, which would render everything again and hide what they look for.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="demo fields" aria-label="React demo">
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

      <TextField
        id="react-query"
        type="search"
        label="Find a service"
        hideLabel
        placeholder="Find a service"
        clearLabel="Clear the search"
        value={query}
        onChange={(event) => add(`event ${event.target.value}`)}
        onValueChange={(next) => {
          add(`query ${next}`)
          setQuery(next)
        }}
      />
      <TextField
        id="react-free"
        type="search"
        label="Uncontrolled search"
        onValueChange={(next) => add(`free ${next}`)}
      />
      <TextField
        id="react-held"
        type="search"
        label="Held by its parent"
        value="kept"
        onValueChange={(next) => add(`held ${next}`)}
      />
      <TextField
        id="react-ignored"
        label="Its parent does not listen"
        value="same"
      />
      <TextArea
        id="react-long"
        label="Controlled note"
        rows={2}
        value={note}
        onValueChange={(next) => {
          add(`note ${next}`)
          setNote(next)
        }}
      />
      <Select
        id="react-unit"
        label="Unit"
        hideLabel
        value={unit}
        onValueChange={(next) => {
          add(`unit ${next}`)
          setUnit(next)
        }}
        options={[
          { value: 'kg', label: 'Kilograms' },
          { value: 'pcs', label: 'Pieces' },
        ]}
      />
      <TextField
        id="react-limit"
        label="Limit"
        suffix={unit}
        short
        inputMode="decimal"
        defaultValue="20"
        hint="For each order."
      />

      {/* What these show at first differs from their value. No one changed them. */}
      <TextField
        id="react-odd-lines"
        label="Another two lines in one"
        value={'three\nfour'}
        onValueChange={(next) => add(`odd-lines ${next}`)}
      />
      <TextField
        id="react-odd-text"
        label="Two lines in one"
        defaultValue={'one\ntwo'}
        onValueChange={(next) => add(`odd-text ${next}`)}
      />
      <TextArea
        id="react-odd-area"
        label="Windows line ends"
        rows={2}
        value={'one\r\ntwo'}
        onValueChange={(next) => add(`odd-area ${next}`)}
      />
      <Select
        id="react-odd-select"
        label="Not among its options"
        value="none"
        onValueChange={(next) => add(`odd-select ${next}`)}
      >
        <optgroup label="Closed" disabled>
          <option value="a">A</option>
        </optgroup>
        <option value="b">B</option>
        <option value="c">C</option>
      </Select>
      <Select
        id="react-odd-first"
        label="No value"
        onValueChange={(next) => add(`odd-first ${next}`)}
        options={[
          { value: 'x', label: 'X', disabled: true },
          { value: 'y', label: 'Y' },
        ]}
      />

      <button
        id="react-fields-render"
        type="button"
        onClick={() => setRenders((n) => n + 1)}
      >
        Render again (<output id="react-fields-renders">{renders}</output>)
      </button>
      <p>
        Changes:{' '}
        <output id="react-fields-log">{log.join(', ') || 'none'}</output>
      </p>
    </section>
  )
}
