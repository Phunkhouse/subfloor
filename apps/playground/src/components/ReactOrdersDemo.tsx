import { Modal } from '@subfloor/react'
import { useRef, useState } from 'react'

/**
 * Demo and test target (R-85), like Santana's orders screen: cancelling an order removes its card,
 * so focus goes to the list's heading instead of the button that is gone. Keeping it gives focus
 * back to that button, the default.
 */
export default function ReactOrdersDemo() {
  const [orders, setOrders] = useState(['Order 101', 'Order 102', 'Order 103'])
  const [asking, setAsking] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const cancelled = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)

  return (
    <section className="demo stack" aria-labelledby="react-orders-title">
      <h3 id="react-orders-title" ref={heading} tabIndex={-1}>
        React orders
      </h3>
      <ul className="orders">
        {orders.map((order) => (
          <li key={order}>
            <span>{order}</span>
            <button
              data-order={order}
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
        id="react-orders-modal"
        title={`Cancel ${asking ?? 'the order'}?`}
        open={open}
        onOpenChange={setOpen}
        // Its card is gone after a cancel: the heading. Otherwise null, the button that opened it.
        returnFocus={() => (cancelled.current ? heading.current : null)}
        footer={
          <>
            <button
              id="react-orders-confirm"
              className="danger"
              onClick={() => {
                cancelled.current = true
                setOrders((list) => list.filter((order) => order !== asking))
                setOpen(false)
              }}
            >
              Cancel the order
            </button>
            <button id="react-orders-keep" onClick={() => setOpen(false)}>
              Keep it
            </button>
          </>
        }
      >
        <p>The customer is told by email.</p>
      </Modal>
    </section>
  )
}
