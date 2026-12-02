import { Sidepanel, Modal, type DialogCloseReason } from '@subfloor/react'
import { useState } from 'react'

/** Demo and test target: the log shows every onOpenChange call. */
export default function ReactDemo() {
  const [open, setOpen] = useState(false)
  const [blockedOpen, setBlockedOpen] = useState(false)
  const [withClose, setWithClose] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const record = (next: boolean, reason?: DialogCloseReason) =>
    setLog((lines) => [...lines, reason ? `${next} ${reason}` : String(next)])

  return (
    <>
      <section className="demo" aria-label="Demo">
        <button
          id="react-open-modal"
          className="primary"
          onClick={() => setOpen(true)}
        >
          Open React modal
        </button>
        <button
          id="react-open-sheet"
          command="show-modal"
          commandfor="react-sheet"
        >
          Open React sheet
        </button>
        <button
          id="react-open-sheet-no-swipe"
          command="show-modal"
          commandfor="react-sheet-no-swipe"
        >
          Open React sheet (no swipe)
        </button>
        <button id="react-open-blocked" onClick={() => setBlockedOpen(true)}>
          Open a blocked React modal
        </button>
        <button id="background-button" type="button">
          A button on the page
        </button>
      </section>
      <p>
        onOpenChange calls:{' '}
        <output id="react-log">{log.join(', ') || 'none'}</output>
      </p>

      <Modal
        title="React modal"
        open={open}
        onOpenChange={(next, reason) => {
          record(next, reason)
          setOpen(next)
        }}
        footer={
          <button id="react-close" onClick={() => setOpen(false)}>
            Close from state
          </button>
        }
      >
        <p>Controlled with useState.</p>
        <label>
          A field <input id="react-input" />
        </label>
      </Modal>

      {/* R-82: a close button added while closing is blocked is marked too. */}
      <Modal
        id="react-blocked"
        title="Blocked React modal"
        open={blockedOpen}
        onOpenChange={setBlockedOpen}
        dismissible={false}
        closeButton={withClose}
        footer={
          <>
            <button id="react-blocked-add" onClick={() => setWithClose(true)}>
              Add the close button
            </button>
            <button
              id="react-blocked-done"
              onClick={() => {
                setBlockedOpen(false)
                setWithClose(false)
              }}
            >
              Done
            </button>
          </>
        }
      >
        <p>Nothing the user does closes it.</p>
      </Modal>

      <Sidepanel
        id="react-sheet"
        title="React sheet"
        placement="bottom"
        onOpenChange={record}
      >
        <p>Uncontrolled, opened by a commandfor button.</p>
      </Sidepanel>
      <Sidepanel
        id="react-sheet-no-swipe"
        title="React sheet, no swipe"
        placement="bottom"
        swipeToClose={false}
      >
        <p>This one is not closed by swiping it down.</p>
      </Sidepanel>
    </>
  )
}
