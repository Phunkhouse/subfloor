'use client'

import { Menu, Modal, Snackbar } from '@subfloor/react'
import { useState } from 'react'

/** Modal, Menu and Snackbar from @subfloor/react, with no CSS imported here. */
export function Demo() {
  const [open, setOpen] = useState(false)
  const [snackbar, setSnackbar] = useState(0)

  return (
    <>
      <button id="open-modal" onClick={() => setOpen(true)}>
        Open modal
      </button>
      <Menu
        id="menu"
        label="Actions"
        menuLabel="Actions"
        items={[{ label: 'Edit' }, { label: 'Delete', danger: true }]}
      />
      <button id="show-snackbar" onClick={() => setSnackbar((n) => n + 1)}>
        Show snackbar
      </button>
      <Modal
        id="modal"
        title="A modal"
        open={open}
        onOpenChange={(next) => setOpen(next)}
      >
        <p>Styled by the component's own CSS.</p>
      </Modal>
      {snackbar > 0 && (
        <Snackbar key={snackbar} onClose={() => setSnackbar(0)}>
          Saved
        </Snackbar>
      )}
    </>
  )
}
