'use client'

import { Menu, MobileNav, Modal, Popover, Segmented } from '@subfloor/react'
import { useState } from 'react'

/** Can all be opened before React hydrates; `startOpen` renders them already open in React. */
export function EarlyDemo({ startOpen }: { startOpen: boolean }) {
  const [log, setLog] = useState<string[]>([])
  const record = (name: string) => (open: boolean, reason?: string) =>
    setLog((all) => [
      ...all,
      [name, String(open), reason].filter(Boolean).join(' '),
    ])
  const [controlled, setControlled] = useState(false)
  const [removed, setRemoved] = useState(false)

  return (
    <>
      <output id="log">{log.join(', ') || 'none'}</output>
      <Popover
        id="popover"
        label="Popover"
        defaultOpen={startOpen}
        onOpenChange={record('popover')}
      >
        Uncontrolled.
      </Popover>
      <Popover
        id="controlled"
        label="Controlled"
        open={controlled}
        onOpenChange={(open, reason) => {
          record('controlled')(open, reason)
          setControlled(open)
        }}
      >
        Controlled.
      </Popover>
      <Popover
        id="held"
        label="Held closed"
        open={false}
        onOpenChange={record('held')}
      >
        Always open=false.
      </Popover>
      <Menu
        id="menu"
        label="Actions"
        menuLabel="Actions"
        items={[{ label: 'Edit' }, { label: 'Delete' }]}
      />
      <button
        id="modal-trigger"
        type="button"
        command="show-modal"
        commandfor="modal"
      >
        Modal
      </button>
      <Segmented
        id="segmented"
        label="Density"
        defaultValue="cosy"
        onValueChange={(value) => setLog((all) => [...all, value])}
        options={[
          { value: 'cosy', label: 'Cosy' },
          { value: 'compact', label: 'Compact' },
        ]}
      />
      <button
        id="nav-trigger"
        type="button"
        command="show-modal"
        commandfor="nav"
      >
        Nav
      </button>
      <button id="elsewhere" type="button">
        Elsewhere
      </button>
      {!removed && (
        <Modal id="modal" title="Modal" onOpenChange={record('modal')}>
          <button id="remove" type="button" onClick={() => setRemoved(true)}>
            Remove this modal
          </button>
        </Modal>
      )}
      <MobileNav
        id="nav"
        links={[{ href: '/plain', label: 'Plain' }]}
        onOpenChange={record('nav')}
      />
    </>
  )
}
