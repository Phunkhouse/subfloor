import { Modal, Sidepanel } from '@subfloor/react'
import { useState } from 'react'

/** Demo and test target: dialogs whose contents are on the page only while open (R-126). */
export default function ReactKeepMountedDemo() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <section className="demo" aria-label="Contents only while open">
        <button id="react-open-lazy" onClick={() => setOpen(true)}>
          Open a modal with fresh contents
        </button>
        <button
          id="react-open-lazy-panel"
          command="show-modal"
          commandfor="react-lazy-panel"
        >
          Open a sidepanel with fresh contents
        </button>
      </section>

      <Modal
        id="react-lazy-modal"
        title="Fresh each time"
        keepMounted={false}
        open={open}
        onOpenChange={setOpen}
        footer={
          <button id="react-lazy-done" onClick={() => setOpen(false)}>
            Done
          </button>
        }
      >
        <p id="react-lazy-text">Here only while the modal is open.</p>
        <label>
          A field <input id="react-lazy-input" />
        </label>
      </Modal>

      <Sidepanel
        id="react-lazy-panel"
        title="Fresh sidepanel"
        keepMounted={false}
      >
        <p id="react-lazy-panel-text">Uncontrolled, opened by a button.</p>
      </Sidepanel>
    </>
  )
}
