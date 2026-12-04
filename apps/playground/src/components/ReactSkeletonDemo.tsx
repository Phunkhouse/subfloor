import { Skeleton, SkeletonLine } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Demo and test target: a card that loads when asked, and loads again. */
export default function ReactSkeletonDemo() {
  const [loaded, setLoaded] = useState(false)

  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section
      ref={section}
      className="demo stack skeletons"
      aria-label="React demo"
    >
      <div className="pair">
        {loaded ? (
          <div id="react-card" className="card">
            <p className="title">Order 1042</p>
            <p>Two loaves of rye and a box of rolls</p>
          </div>
        ) : (
          <Skeleton id="react-card" className="card" label="Loading the order…">
            <SkeletonLine className="title" width="50%" />
            <SkeletonLine width={240} />
          </Skeleton>
        )}
      </div>
      <div className="actions">
        <button
          id="react-card-load"
          type="button"
          onClick={() => setLoaded((value) => !value)}
        >
          {loaded ? 'Load again' : 'Show the order'}
        </button>
      </div>
    </section>
  )
}
