import { Count, Tag } from '@subfloor/react'
import { useEffect, useRef } from 'react'

/** Demo and test target: Tag and Count from React. */
export default function ReactTagDemo() {
  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="demo stack tags" aria-label="React demo">
      <p className="row">
        <Tag id="react-tag" tone="done" dot>
          Delivered
        </Tag>
        <Tag
          id="react-icon"
          tone="attention"
          icon={
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="8" cy="8" r="6" />
            </svg>
          }
        >
          Pending
        </Tag>
        <Tag id="react-deal" tone="deal">
          Negotiated price
        </Tag>
        <Tag id="react-paired" tone="booked">
          Booked
        </Tag>
        <Count id="react-paired-count" tone="booked" strong label="booked">
          4
        </Count>
      </p>
      <h4 className="count-heading">
        Not in a project{' '}
        <Count id="react-count" label="accounts">
          5
        </Count>
      </h4>
    </section>
  )
}
