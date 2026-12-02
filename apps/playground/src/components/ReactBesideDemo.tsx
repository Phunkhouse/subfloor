import { Sidepanel, type DialogCloseReason } from '@subfloor/react'
import { useEffect, useRef, useState } from 'react'

const orders = ['Order 7', 'Order 8', 'Order 9']

/**
 * A list with its item beside it in React (R-90 to R-93): `open` follows the chosen item, and
 * another item swaps the content while the panel stays open, as the app decides. The log shows
 * every onOpenChange call.
 */
export default function ReactBesideDemo() {
  const [chosen, setChosen] = useState<string | null>(null)
  const [log, setLog] = useState<string[]>([])
  const record = (next: boolean, reason?: DialogCloseReason) =>
    setLog((lines) => [...lines, reason ? `${next} ${reason}` : String(next)])

  // For the tests: React has hydrated everything here.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="beside" aria-label="React demo">
      <div className="beside-list">
        <ul>
          {orders.map((order) => (
            <li key={order}>
              <button
                type="button"
                id={`react-${order.replace(' ', '-').toLowerCase()}`}
                aria-pressed={chosen === order}
                onClick={() => setChosen(order)}
              >
                {order}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          id="react-close-from-list"
          onClick={() => setChosen(null)}
        >
          Close the panel from the list
        </button>
        <p>
          onOpenChange calls:{' '}
          <output id="react-beside-log">{log.join(', ') || 'none'}</output>
        </p>
      </div>
      <Sidepanel
        id="react-beside"
        title={chosen ?? 'Order'}
        placement="bottom"
        inlineAt="(min-width: 768px)"
        open={chosen !== null}
        headerActions={
          chosen && (
            <>
              <span id="react-position">
                {orders.indexOf(chosen) + 1} of {orders.length}
              </span>
              <button
                type="button"
                className="sf-dialog__action"
                id="react-next"
                aria-label="Next order"
                onClick={() =>
                  setChosen(
                    orders[
                      Math.min(orders.length - 1, orders.indexOf(chosen) + 1)
                    ],
                  )
                }
              >
                ›
              </button>
            </>
          )
        }
        onOpenChange={(next, reason) => {
          record(next, reason)
          if (!next) setChosen(null)
        }}
      >
        <p id="react-beside-shown">{chosen}</p>
        <label>
          Note <input id="react-beside-note" />
        </label>
      </Sidepanel>
    </section>
  )
}
