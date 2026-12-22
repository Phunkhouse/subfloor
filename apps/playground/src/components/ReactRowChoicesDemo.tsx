import { Checkbox, CheckboxGroup, RadioGroup, ScrollRow } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

const values = Array.from({ length: 10 }, (_, i) => String(i))

/** Rows whose choice the parent sets: React changes `checked` without an event (R-107, R-145). */
export default function ReactRowChoicesDemo() {
  const [value, setValue] = useState('0')
  const [renders, setRenders] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => root.current?.setAttribute('data-hydrated', ''), [])
  const options = values.map((v) => ({ value: v, label: `Filter ${v}` }))
  return (
    <div
      id="row-choices"
      ref={root}
      data-renders={renders}
      style={{ width: 200 }}
    >
      <button id="choose-first" type="button" onClick={() => setValue('0')}>
        First
      </button>
      <button id="choose-last" type="button" onClick={() => setValue('9')}>
        Last
      </button>
      <button
        id="render-again"
        type="button"
        onClick={() => setRenders(renders + 1)}
      >
        Render
      </button>
      {(['ltr', 'rtl'] as const).map((dir) => (
        <RadioGroup
          key={dir}
          id={`radios-${dir}`}
          dir={dir}
          label="One filter"
          look="chips"
          scroll
          options={options}
          value={value}
          onValueChange={setValue}
        />
      ))}
      <CheckboxGroup id="checkboxes" label="Some filters" look="chips" scroll>
        {values.map((v) => (
          <Checkbox
            key={v}
            label={`Filter ${v}`}
            checked={v === value}
            onChange={() => setValue(v)}
          />
        ))}
      </CheckboxGroup>
      <div id="own-inputs">
        <ScrollRow label="Inputs of the page">
          {values.map((v) => (
            <label key={v} style={{ whiteSpace: 'nowrap' }}>
              <input
                type="radio"
                checked={v === value}
                onChange={() => setValue(v)}
              />
              Filter {v}
            </label>
          ))}
        </ScrollRow>
      </div>
    </div>
  )
}
