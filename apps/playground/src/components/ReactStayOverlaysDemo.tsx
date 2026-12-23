import {
  Menu,
  MobileNav,
  Modal,
  NumberField,
  Popover,
  Sidepanel,
  ThemeMenu,
} from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

/** Test target (R-213): React's overlays in an island that stays while Astro changes the page. */
export default function ReactStayOverlaysDemo() {
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  const [modal, setModal] = useState(false)
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} aria-label="React island">
      <button id="stay-open" onClick={() => setModal(true)}>
        Open the React modal
      </button>
      <Modal
        id="stay-modal"
        title="React modal"
        open={modal}
        onOpenChange={(open) => {
          setModal(open)
          add(`modal ${open}`)
        }}
      >
        <p>Stays.</p>
      </Modal>
      <button command="show-modal" commandfor="stay-panel" id="stay-panel-open">
        Open the React sidepanel
      </button>
      <Sidepanel
        id="stay-panel"
        title="React sidepanel"
        inlineAt="(min-width: 1px)"
        onOpenChange={(open) => add(`panel ${open}`)}
      >
        <p>Stays open.</p>
      </Sidepanel>
      <button command="show-modal" commandfor="stay-nav" id="stay-nav-open">
        Open the React menu
      </button>
      <MobileNav
        id="stay-nav"
        title="React nav"
        links={[{ href: '#here', label: 'Here' }]}
        onOpenChange={(open) => add(`nav ${open}`)}
      />
      <Popover
        id="stay-popover"
        label="React popover"
        onOpenChange={(open) => add(`popover ${open}`)}
      >
        <p>Stays.</p>
      </Popover>
      <Menu
        id="stay-menu"
        label="React actions"
        menuLabel="React actions"
        items={['One', 'Two', 'Three'].map((label) => ({
          label,
          onSelect: () => add(`chose ${label}`),
        }))}
      />
      <ThemeMenu id="stay-theme" />
      <NumberField
        id="stay-number"
        label="React number"
        defaultValue={2}
        step={1}
        onValueChange={(next) => add(`number ${next}`)}
      />
      <button id="stay-clear" onClick={() => setLog([])}>
        Clear
      </button>
      <output id="stay-log">{log.join(', ') || 'none'}</output>
    </section>
  )
}
