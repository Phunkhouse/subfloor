import { NumberField } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: a controlled number; the log shows every onValueChange call. */
export default function ReactNumberDemo() {
  const [value, setValue] = useState<number | null>(null)
  const [log, setLog] = useState<string[]>([])

  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <>
      <section ref={section} className="demo fields" aria-label="React demo">
        <NumberField
          id="react-quantity"
          label="React quantity"
          suffix="kg"
          locale="cs"
          decimals={1}
          step={0.5}
          min={0}
          max={50}
          buttons
          value={value}
          onValueChange={(next) => {
            setValue(next)
            setLog((lines) => [...lines, String(next)])
          }}
        />
        <NumberField
          id="react-beside"
          label="React pieces"
          locale="en"
          decimals={0}
          step={1}
          min={0}
          max={99}
          short
          buttons="beside"
        />
        <button
          id="react-number-set"
          type="button"
          onClick={() => setValue(4.5)}
        >
          Set to 4.5
        </button>
      </section>
      <p>
        Value: <output id="react-number-value">{String(value)}</output>.
        onValueChange:{' '}
        <output id="react-number-log">{log.join(', ') || 'none'}</output>
      </p>
    </>
  )
}
