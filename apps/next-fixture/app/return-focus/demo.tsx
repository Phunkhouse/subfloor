'use client'

import { Modal } from '@subfloor/react'
import { useRef, useState } from 'react'

/** Cancelling removes the order's card, so focus goes to the heading. */
export function OrdersDemo() {
  const [orders, setOrders] = useState(['A', 'B'])
  const [asking, setAsking] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const cancelled = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)

  return (
    <>
      <h1 id="heading" ref={heading} tabIndex={-1}>
        Orders
      </h1>
      <ul>
        {orders.map((order) => (
          <li key={order}>
            <button
              id={`cancel-${order}`}
              onClick={() => {
                cancelled.current = false
                setAsking(order)
                setOpen(true)
              }}
            >
              Cancel {order}
            </button>
          </li>
        ))}
      </ul>
      <Modal
        id="confirm"
        title="Cancel the order?"
        open={open}
        onOpenChange={setOpen}
        returnFocus={() => (cancelled.current ? heading.current : null)}
        footer={
          <>
            <button
              id="confirm-cancel"
              onClick={() => {
                cancelled.current = true
                setOrders((list) => list.filter((order) => order !== asking))
                setOpen(false)
              }}
            >
              Cancel the order
            </button>
            <button id="confirm-keep" onClick={() => setOpen(false)}>
              Keep it
            </button>
          </>
        }
      >
        <p>The customer is told by email.</p>
      </Modal>
    </>
  )
}
