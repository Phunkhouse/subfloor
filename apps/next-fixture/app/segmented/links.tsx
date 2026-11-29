'use client'

import { SegmentedLinks } from '@subfloor/react'
import Link from 'next/link'

/** SegmentedLinks with the Next.js router: `renderLink` needs a client component. */
export function ViewLinks({ view }: { view: string }) {
  return (
    <SegmentedLinks
      label="View"
      kind="view"
      links={[
        { href: '/segmented', label: 'List', current: view === 'list' },
        {
          href: '/segmented?view=board',
          label: 'Board',
          current: view === 'board',
        },
      ]}
      renderLink={(props) => <Link {...props} scroll={false} />}
    />
  )
}
