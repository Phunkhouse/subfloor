'use client'

import { MobileNav } from '@subfloor/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

/**
 * O-07 (SUB-5): `MobileNav` with the Next.js router, in a layout that stays across both pages, as
 * a site's header does. Every reported change is listed, so a test counts the `navigate` closes.
 */
export function Menu() {
  const path = usePathname()
  const [log, setLog] = useState<string[]>([])
  return (
    <header style={{ position: 'sticky', top: 0, background: 'Canvas' }}>
      <button
        id="nav-toggle"
        type="button"
        command="show-modal"
        commandfor="site-nav"
      >
        Menu
      </button>
      <MobileNav
        id="site-nav"
        links={[
          {
            href: '/mobile-nav',
            label: 'First page',
            current: path === '/mobile-nav',
          },
          {
            href: '/mobile-nav/next',
            label: 'Next page',
            current: path === '/mobile-nav/next',
          },
        ]}
        renderLink={(props) => <Link {...props} />}
        onOpenChange={(open, reason) =>
          setLog((all) => [
            ...all,
            [String(open), reason].filter(Boolean).join(' '),
          ])
        }
      />
      <ol id="nav-log">
        {log.map((entry, i) => (
          <li key={i}>{entry}</li>
        ))}
      </ol>
    </header>
  )
}
