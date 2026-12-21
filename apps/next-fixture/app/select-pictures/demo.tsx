'use client'

import { Select } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Pictures in a server-rendered select: the browser fills its closed box, not React (R-192). */
export function Demo() {
  const [project, setProject] = useState('blue')
  // For the test: React has hydrated this. Not by state, which would render the select again.
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => root.current?.setAttribute('data-hydrated', ''), [])
  return (
    <div ref={root}>
      <Select
        id="project"
        label="Project"
        inlineLabel
        changedFrom="all"
        value={project}
        onValueChange={setProject}
        options={[
          { value: 'all', label: 'All projects' },
          { value: 'blue', label: 'Blue', mark: 'rgb(0, 0, 255)' },
          {
            value: 'drawn',
            label: 'Drawn',
            icon: (
              <svg viewBox="0 0 16 16">
                <circle cx="8" cy="8" r="7" />
              </svg>
            ),
          },
        ]}
      />
      <output id="project-value">{project}</output>
    </div>
  )
}
