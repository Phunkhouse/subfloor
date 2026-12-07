import { ButtonLink, EmptyState } from '@subfloor/react'
import { useEffect, useRef } from 'react'

/** Demo and test target: EmptyState from React. */
export default function ReactEmptyStateDemo() {
  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section
      ref={section}
      className="demo stack empties"
      aria-label="React demo"
    >
      <EmptyState
        id="react-empty"
        title="No sites yet"
        titleAs="h3"
        art={
          <svg viewBox="0 0 120 80" fill="none" stroke="currentColor">
            <rect
              x="10"
              y="10"
              width="100"
              height="60"
              rx="8"
              strokeWidth="3"
            />
          </svg>
        }
        action={
          <ButtonLink id="react-empty-action" href="#react-empty">
            Add a site
          </ButtonLink>
        }
      >
        A site appears here once one of your accounts serves it.
      </EmptyState>
      <EmptyState id="react-empty-center" align="center" title="Nothing here">
        Words only, centred.
      </EmptyState>
      <EmptyState
        id="react-empty-plain"
        className="your-plain-empty"
        title="No invoices this month"
        action={
          <>
            <ButtonLink href="#react-empty-plain">Import</ButtonLink>
            <ButtonLink href="#react-empty-plain">Create one</ButtonLink>
          </>
        }
      >
        Plain, with its own gaps.
      </EmptyState>
    </section>
  )
}
