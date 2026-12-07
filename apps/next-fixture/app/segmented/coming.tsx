'use client'

import { SegmentedLinks } from '@subfloor/react'
import Link from 'next/link'
import { useState } from 'react'

/** R-131 with the Next.js router: a link in the middle comes and goes, as in Kultomat's view tabs. */
export function ComingLinks() {
  const [shown, setShown] = useState(true)
  return (
    <>
      <SegmentedLinks
        id="coming"
        label="Programme"
        kind="view"
        links={[
          { href: '/segmented', label: 'Soon', current: true },
          ...(shown
            ? [{ href: '/segmented?view=for-you', label: 'For you' }]
            : []),
          { href: '/segmented?view=new', label: 'New' },
        ]}
        renderLink={(props) => <Link {...props} scroll={false} />}
      />
      <button id="toggle-middle" type="button" onClick={() => setShown(!shown)}>
        Toggle the middle link
      </button>
    </>
  )
}
