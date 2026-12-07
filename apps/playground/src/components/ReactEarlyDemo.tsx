import { Sidepanel, Menu, MobileNav, Modal, Popover } from '@subfloor/react'
import { useState } from 'react'

/** Every onOpenChange call of one component, shown in `<output id="<id>-log">`. */
function useLog() {
  const [lines, setLines] = useState<string[]>([])
  const record = (open: boolean, reason?: string) =>
    setLines((all) => [...all, reason ? `${open} ${reason}` : String(open)])
  return [lines.join(', ') || 'none', record] as const
}

/** Demo and test target: each can be opened before React hydrates (R-04, R-19, R-20). */
export default function ReactEarlyDemo() {
  const [popoverLog, popoverChange] = useLog()
  const [controlledLog, controlledChange] = useLog()
  const [heldLog, heldChange] = useLog()
  const [sidepanelLog, sidepanelChange] = useLog()
  const [modalLog, modalChange] = useLog()
  const [navLog, navChange] = useLog()
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <section className="demo" aria-label="Demo">
        <Popover
          id="early-popover"
          label="Popover"
          onOpenChange={popoverChange}
        >
          <p>Uncontrolled.</p>
        </Popover>
        <Popover
          id="early-controlled"
          label="Controlled popover"
          open={popoverOpen}
          onOpenChange={(open, reason) => {
            controlledChange(open, reason)
            setPopoverOpen(open)
          }}
        >
          <button
            id="early-controlled-close"
            type="button"
            onClick={() => setPopoverOpen(false)}
          >
            Close from state
          </button>
        </Popover>
        <Popover
          id="early-held"
          label="Popover held closed"
          open={false}
          onOpenChange={heldChange}
        >
          <p>The parent keeps passing open=false.</p>
        </Popover>
        <Menu
          id="early-menu"
          label="Menu"
          menuLabel="Actions"
          items={[{ label: 'Edit' }, { label: 'Delete' }]}
        />
        <button
          id="early-sidepanel-trigger"
          type="button"
          command="show-modal"
          commandfor="early-sidepanel"
        >
          Sidepanel
        </button>
        <button
          id="early-modal-trigger"
          type="button"
          command="show-modal"
          commandfor="early-modal"
        >
          Controlled modal
        </button>
        <button
          id="early-lazy-trigger"
          type="button"
          command="show-modal"
          commandfor="early-lazy"
        >
          Sidepanel, contents only while open
        </button>
        <button
          id="early-nav-trigger"
          type="button"
          command="show-modal"
          commandfor="early-nav"
        >
          Mobile nav
        </button>
      </section>
      <p>onOpenChange calls:</p>
      <ul>
        <li>
          Popover: <output id="early-popover-log">{popoverLog}</output>
        </li>
        <li>
          Controlled popover:{' '}
          <output id="early-controlled-log">{controlledLog}</output>
        </li>
        <li>
          Popover held closed: <output id="early-held-log">{heldLog}</output>
        </li>
        <li>
          Sidepanel: <output id="early-sidepanel-log">{sidepanelLog}</output>
        </li>
        <li>
          Controlled modal: <output id="early-modal-log">{modalLog}</output>
        </li>
        <li>
          Mobile nav: <output id="early-nav-log">{navLog}</output>
        </li>
      </ul>

      <Sidepanel
        id="early-sidepanel"
        title="Sidepanel"
        onOpenChange={sidepanelChange}
      >
        <p>Uncontrolled.</p>
      </Sidepanel>
      <Modal
        id="early-modal"
        title="Controlled modal"
        open={modalOpen}
        onOpenChange={(open, reason) => {
          modalChange(open, reason)
          setModalOpen(open)
        }}
      >
        <button
          id="early-modal-close"
          type="button"
          onClick={() => setModalOpen(false)}
        >
          Close from state
        </button>
      </Modal>
      {/* R-127: opened before React, its contents arrive when React hydrates. */}
      <Sidepanel
        id="early-lazy"
        title="Contents only while open"
        keepMounted={false}
      >
        <p id="early-lazy-text">Arrives with React.</p>
      </Sidepanel>
      <MobileNav
        id="early-nav"
        links={[{ href: '#main', label: 'Content' }]}
        onOpenChange={navChange}
      />
    </>
  )
}
