import { ButtonLook, Disclosure, TextField } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

const hidden = ['Rye bread', 'Poppy-seed roll', 'Spelt loaf']

/** Demo and test target: Disclosure from React, uncontrolled and held open by a search. */
export default function ReactDisclosureDemo() {
  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  const [log, setLog] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const found = hidden.filter(
    (name) => query && name.toLowerCase().includes(query.toLowerCase()),
  )
  // A search that finds something in the section holds it open.
  const held = found.length > 0

  return (
    <section
      ref={section}
      className="demo stack disclosures"
      aria-label="React demo"
    >
      <Disclosure
        id="react-disclosure"
        title="Delivery notes"
        onOpenChange={(now) =>
          setLog((lines) => [...lines, `uncontrolled: ${now}`])
        }
      >
        Leave it at the back door after 6:00.
      </Disclosure>

      <Disclosure id="react-disclosure-end" marker="end" title="Opening hours">
        Monday to Friday, 7:00 to 18:00.
      </Disclosure>

      <Disclosure
        id="react-disclosure-chevron"
        marker="end"
        title="Who can see it?"
        markerIcon={
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <title>Chevron</title>
            <path d="M4 6l4 4 4-4" />
          </svg>
        }
      >
        Only you.
      </Disclosure>

      <Disclosure
        id="react-disclosure-icon"
        title="Questions"
        icon={
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 5h16v11H9l-5 4z" />
          </svg>
        }
      >
        Three questions for the interview.
      </Disclosure>

      <Disclosure
        id="react-disclosure-own"
        marker="end"
        summary={
          <>
            <h3 className="sf-disclosure__title">Offer</h3>
            <span className="muted">since 9 December</span>
            <ButtonLook>Change phase</ButtonLook>
          </>
        }
      >
        Applied, Replied, Interview, <strong>Offer</strong>, Closed.
      </Disclosure>

      <TextField
        id="react-disclosure-search"
        type="search"
        label="Search the price list"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <Disclosure
        id="react-disclosure-held"
        title="Hidden from the catalogue"
        titleAs="h3"
        count={hidden.length}
        open={open || held}
        onOpenChange={(now) => {
          setLog((lines) => [...lines, `controlled: ${now}`])
          // While a search holds it open, a press does not close it.
          if (!held) setOpen(now)
        }}
      >
        <ul>
          {hidden.map((name) => (
            <li key={name} data-found={found.includes(name) ? '' : undefined}>
              {name}
            </li>
          ))}
        </ul>
      </Disclosure>

      <output id="react-disclosure-log" className="disclosure-log">
        {log.join('\n')}
      </output>
    </section>
  )
}
