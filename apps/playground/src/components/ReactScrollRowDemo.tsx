import { Modal, ScrollRow } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

const chips = [
  'All',
  'Bread',
  'Rolls',
  'Cakes',
  'Pastries',
  'Biscuits',
  'Drinks',
  'Sandwiches',
  'Salads',
  'Desserts',
]

/** Demo and test target: chips whose pressed one is React state; it starts at the first. */
export default function ReactScrollRowDemo() {
  const [picked, setPicked] = useState('All')
  const [renders, setRenders] = useState(0)
  const [dates, setDates] = useState(false)

  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section
      ref={section}
      className="demo stack rows"
      aria-label="React demo"
      data-renders={renders}
    >
      <ScrollRow id="react-chips" role="group" label="React category">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className="chip"
            aria-pressed={chip === picked}
            onClick={() => setPicked(chip)}
          >
            {chip}
          </button>
        ))}
      </ScrollRow>
      {/* R-137: a dialog opened through React state, from a chip in a row: no command button tells
          it its opener, so it takes the pressed chip, also where Safari focused the row. */}
      <ScrollRow id="react-openers" role="group" label="React filters">
        <button
          id="react-open-dates"
          type="button"
          className="chip"
          onClick={() => setDates(true)}
        >
          Dates
        </button>
        <button type="button" className="chip">
          Price
        </button>
        <button type="button" className="chip">
          Distance
        </button>
      </ScrollRow>
      <Modal
        id="react-dates-modal"
        title="Dates"
        open={dates}
        onOpenChange={setDates}
      >
        <p>Pick the days you want to see.</p>
      </Modal>
      <div className="actions">
        <button
          id="react-row-far"
          type="button"
          onClick={() => setPicked('Desserts')}
        >
          Pick Desserts
        </button>
        <button
          id="react-row-first"
          type="button"
          onClick={() => setPicked('All')}
        >
          Pick All
        </button>
        <button
          id="react-row-render"
          type="button"
          onClick={() => setRenders((n) => n + 1)}
        >
          Render again
        </button>
      </div>
    </section>
  )
}
