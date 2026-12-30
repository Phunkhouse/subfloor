'use client'

import {
  Calendar,
  Checkbox,
  DateField,
  Disclosure,
  FileField,
  Menu,
  MobileNav,
  Modal,
  NumberField,
  Popover,
  RadioGroup,
  Segmented,
  Select,
  Switch,
  TextArea,
  TextField,
  TimeField,
  type DayRange,
} from '@subfloor/react'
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
  const [ticked, setTicked] = useState(false)
  const [shown, setShown] = useState(false)
  const [query, setQuery] = useState('')
  const [unit, setUnit] = useState('kg')
  const [day, setDay] = useState('')
  const [time, setTime] = useState('')
  const [stay, setStay] = useState<DayRange>({ start: '', end: '' })
  const [qty, setQty] = useState<number | null>(null)
  const add = (line: string) => setLog((all) => [...all, line])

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
      <Disclosure
        id="disclosure"
        title="Uncontrolled"
        onOpenChange={(open) => add(`disclosure ${open}`)}
      >
        Inside.
      </Disclosure>
      <Disclosure
        id="shown"
        title="Controlled"
        open={shown}
        onOpenChange={(open) => {
          add(`shown ${open}`)
          setShown(open)
        }}
      >
        Inside.
      </Disclosure>
      <Disclosure
        id="kept-closed"
        title="Held closed by its parent"
        open={false}
        onOpenChange={(open) => add(`kept-closed ${open}`)}
      >
        Inside.
      </Disclosure>
      <Checkbox
        id="ticked"
        label="Controlled"
        checked={ticked}
        onCheckedChange={(next) => {
          add(`ticked ${next}`)
          setTicked(next)
        }}
      />
      <Checkbox
        id="unticked"
        label="Held by its parent"
        checked={false}
        onCheckedChange={(next) => add(`unticked ${next}`)}
      />
      <Switch
        id="switch"
        label="Uncontrolled"
        onCheckedChange={(next) => add(`switch ${next}`)}
      />
      <RadioGroup
        id="plan"
        label="Plan"
        defaultValue="free"
        onValueChange={(value) => add(`plan ${value}`)}
        options={[
          { value: 'free', label: 'Free' },
          { value: 'pro', label: 'Pro' },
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
      <button
        id="lazy-trigger"
        type="button"
        command="show-modal"
        commandfor="lazy"
      >
        Lazy modal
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
      {/* R-127: its contents arrive with React. */}
      <Modal
        id="lazy"
        title="Lazy modal"
        keepMounted={false}
        onOpenChange={record('lazy')}
      >
        <p id="lazy-text">Arrives with React.</p>
      </Modal>
      <MobileNav
        id="nav"
        links={[{ href: '/plain', label: 'Plain' }]}
        onOpenChange={record('nav')}
      />
      {/* Last: above `#elsewhere`, they would push it under Next.js's development badge. */}
      <TextField
        id="query"
        type="search"
        label="Controlled search"
        value={query}
        onValueChange={(next) => {
          add(`query ${next}`)
          setQuery(next)
        }}
      />
      <TextField
        id="kept"
        label="Held by its parent"
        value=""
        onValueChange={(next) => add(`kept ${next}`)}
      />
      <NumberField
        id="qty"
        label="Quantity"
        locale="cs"
        step={0.5}
        min={0}
        buttons
        value={qty}
        onValueChange={(next) => {
          add(`qty ${next}`)
          setQty(next)
        }}
      />
      <NumberField
        id="held-qty"
        label="Quantity held by its parent"
        locale="cs"
        value={1}
        onValueChange={(next) => add(`held-qty ${next}`)}
      />
      <FileField
        id="file"
        label="File"
        onFileChange={(file) => add(`file ${file?.name}`)}
      />
      <DateField
        id="day"
        label="Day"
        value={day}
        onValueChange={(next) => {
          add(`day ${next}`)
          setDay(next)
        }}
      />
      <Calendar
        id="stay"
        aria-label="Stay"
        mode="range"
        value={stay}
        onValueChange={(next) => {
          add(`stay ${next.start}/${next.end}`)
          setStay(next)
        }}
      />
      <Calendar
        id="held-stay"
        aria-label="Stay held by its parent"
        mode="range"
        value={{ start: '2026-11-20', end: '2026-11-22' }}
        onValueChange={(next) => add(`held-stay ${next.start}/${next.end}`)}
      />
      <DateField
        id="fixed"
        label="Held by its parent"
        value="2026-11-30"
        onValueChange={(next) => add(`fixed ${next}`)}
      />
      <TimeField
        id="time"
        label="Time"
        value={time}
        onValueChange={(next) => {
          add(`time ${next}`)
          setTime(next)
        }}
      />
      <TimeField
        id="held-time"
        label="Held by its parent"
        value="14:30"
        onValueChange={(next) => add(`held-time ${next}`)}
      />
      <TextArea
        id="note"
        label="Uncontrolled"
        onValueChange={(next) => add(`note ${next}`)}
      />
      <Select
        id="unit"
        label="Unit"
        value={unit}
        onValueChange={(next) => {
          add(`unit ${next}`)
          setUnit(next)
        }}
        options={[
          { value: 'kg', label: 'Kilograms' },
          { value: 'pcs', label: 'Pieces' },
        ]}
      />
    </>
  )
}
