import { NumberField } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

const FIRST = { min: 0, max: 20, step: 1, locale: 'en', decimals: 1 }
type Settings = Partial<typeof FIRST> & {
  buttons?: boolean
  disabled?: boolean
  error?: string
}

/** Test target (R-204): a field whose settings the test changes without mounting it again. */
export default function ReactNumberLimitsDemo() {
  const [settings, setSettings] = useState<Settings>({
    ...FIRST,
    buttons: true,
  })
  const [log, setLog] = useState<string[]>([])
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    Object.assign(window, {
      setNumberSettings: (next: Settings) =>
        setSettings((now) => ({ ...now, ...next })),
    })
    section.current?.setAttribute('data-hydrated', '')
  }, [])

  return (
    <section ref={section} className="fields" aria-label="React limits">
      <form id="react-limits-form">
        <NumberField
          id="react-limits"
          label="React limits"
          defaultValue={2}
          onValueChange={(next) => setLog((lines) => [...lines, String(next)])}
          {...settings}
        />
      </form>
      <output id="react-limits-log">{log.join(', ') || 'none'}</output>
    </section>
  )
}
