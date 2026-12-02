import { MobileNav, type DialogCloseReason } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/**
 * The top sheet and a submenu in React (R-86 to R-89): a bar of its own that scrolls with the page,
 * so the sheet starts wherever it ends. Its links change the URL with `history.pushState`, as a
 * router does. The log shows every onOpenChange call.
 */
export default function ReactTopNavDemo() {
  const [view, setView] = useState('home')
  const [log, setLog] = useState<string[]>([])
  const record = (next: boolean, reason?: DialogCloseReason) =>
    setLog((lines) => [...lines, reason ? `${next} ${reason}` : String(next)])

  // For the tests: React has hydrated everything here.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  const views = [
    { href: '?view=home', label: 'Home', view: 'home' },
    { href: '?view=settings', label: 'Settings', view: 'settings' },
    { href: '?view=billing', label: 'Billing', view: 'billing' },
  ]
  const item = (v: (typeof views)[number]) => ({
    href: v.href,
    label: v.label,
    current: v.view === view,
  })

  return (
    <section ref={section} aria-label="React demo">
      <header className="react-bar">
        <span>React bar</span>
        <button
          id="react-open-top"
          type="button"
          command="show-modal"
          commandfor="react-top-nav"
          aria-haspopup="dialog"
        >
          Menu
        </button>
      </header>
      <p>
        View: <output id="react-top-view">{view}</output>. onOpenChange calls:{' '}
        <output id="react-top-log">{log.join(', ') || 'none'}</output>
      </p>

      <MobileNav
        id="react-top-nav"
        title="React menu"
        placement="top"
        links={[
          item(views[0]),
          { label: 'Account', links: [item(views[1]), item(views[2])] },
        ]}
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
    </section>
  )
}
