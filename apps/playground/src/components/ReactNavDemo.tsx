import { MobileNav, type DialogCloseReason } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/**
 * Demo and test target for R-11 with a client-side router: the links change the URL with
 * `history.pushState`, as Next.js does, and the page stays. The log shows every onOpenChange call.
 */
export default function ReactNavDemo() {
  const [view, setView] = useState('home')
  const [log, setLog] = useState<string[]>([])
  const record = (next: boolean, reason?: DialogCloseReason) =>
    setLog((lines) => [...lines, reason ? `${next} ${reason}` : String(next)])

  // For the tests: React has hydrated everything here. Not by state, which would render it again.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  const views = [
    { href: '?view=home', label: 'Home', view: 'home' },
    { href: '?view=settings', label: 'Settings', view: 'settings' },
  ]

  return (
    <>
      <section ref={section} className="demo" aria-label="React demo">
        <button
          id="react-open-nav"
          className="primary"
          command="show-modal"
          commandfor="react-nav"
          aria-haspopup="dialog"
        >
          Open React menu
        </button>
        <button
          id="react-open-logo-nav"
          command="show-modal"
          commandfor="react-logo-nav"
          aria-haspopup="dialog"
        >
          Open React menu with a logo
        </button>
      </section>
      <p>
        View: <output id="react-view">{view}</output>. onOpenChange calls:{' '}
        <output id="react-nav-log">{log.join(', ') || 'none'}</output>
      </p>

      <MobileNav
        id="react-nav"
        title="React menu"
        placement="start"
        links={views.map((v) => ({
          href: v.href,
          label: v.label,
          current: v.view === view,
        }))}
        renderLink={(props) => (
          <a
            {...props}
            onClick={(event) => {
              // A stand-in for a router's <Link>.
              event.preventDefault()
              history.pushState(null, '', props.href)
              setView(new URLSearchParams(props.href).get('view') ?? 'home')
            }}
          />
        )}
        onOpenChange={record}
      />
      <MobileNav
        id="react-logo-nav"
        title="React site menu"
        logo={
          <svg width="112" height="28" viewBox="0 0 112 28" fill="currentColor">
            <path d="M0 4h20v6H0zM4 12h20v6H4zM0 20h20v6H0z" />
            <path d="M34 9h78v10H34z" />
          </svg>
        }
        links={[{ href: '#nav-target', label: 'The end of this page' }]}
      />
    </>
  )
}
