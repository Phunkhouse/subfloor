import { Banner, Button, Note } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: a send that fails, said at once by a banner and a note. */
export default function ReactBannerDemo() {
  const [failed, setFailed] = useState(false)

  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section
      ref={section}
      className="demo stack banners"
      aria-label="React demo"
    >
      <Banner
        id="react-banner"
        tone="done"
        title="Order 1042 is ready"
        titleAs="h3"
        action={<Button>Open it</Button>}
      >
        Pick it up on Friday at 8:00.
      </Banner>
      <h3 id="react-hours-heading">Opening hours</h3>
      <Banner
        id="react-hours"
        role="region"
        aria-labelledby="react-hours-heading"
      >
        Closed on 24 and 25 December.
      </Banner>
      <div className="actions">
        <button id="react-send" type="button" onClick={() => setFailed(true)}>
          Send the order
        </button>
      </div>
      {failed && (
        <>
          <Banner
            id="react-failed"
            role="alert"
            tone="problem"
            title="The order was not sent"
          >
            The bakery did not answer.
          </Banner>
          <Note id="react-note" tone="problem" role="alert">
            Try again in a minute.
          </Note>
        </>
      )}
    </section>
  )
}
