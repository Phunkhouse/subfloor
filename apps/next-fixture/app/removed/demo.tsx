'use client'

import { Modal } from '@subfloor/react'
import { useLayoutEffect, useRef, useState } from 'react'

/** R-97: a modal removed while open, as a route change would; the page may move focus first. */
export function RemovedDemo() {
  const [shown, setShown] = useState(false)
  const [withHeading, setWithHeading] = useState(false)
  // Closed by the user, then removed by the page as it moves on (a route).
  const [byRoute, setByRoute] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const stop = useRef<HTMLButtonElement>(null)
  const moveOn = useRef(false)

  useLayoutEffect(() => {
    if (shown || !moveOn.current) return
    moveOn.current = false
    stop.current?.focus()
  }, [shown])

  const remove = (moving: boolean) => {
    moveOn.current = moving
    setShown(false)
  }

  return (
    <>
      <h1 id="heading" ref={heading} tabIndex={-1}>
        Orders
      </h1>
      <button
        type="button"
        id="open"
        onClick={() => {
          setWithHeading(false)
          setByRoute(false)
          setShown(true)
        }}
      >
        Open
      </button>
      <button
        type="button"
        id="open-route"
        onClick={() => {
          setWithHeading(false)
          setByRoute(true)
          setShown(true)
        }}
      >
        Open, the route moves on when it closes
      </button>
      <button
        type="button"
        id="open-heading"
        onClick={() => {
          setWithHeading(true)
          setByRoute(false)
          setShown(true)
        }}
      >
        Open, back to the heading
      </button>
      <button type="button" id="stop" ref={stop}>
        Next stop
      </button>
      {shown && (
        <Modal
          id="removed"
          title="Order"
          open
          onOpenChange={(next) => {
            if (next) return
            if (byRoute) moveOn.current = true
            setShown(false)
          }}
          returnFocus={withHeading ? () => heading.current : undefined}
        >
          <button type="button" id="remove" onClick={() => remove(false)}>
            Remove
          </button>
          <button type="button" id="remove-moved" onClick={() => remove(true)}>
            Remove, next stop
          </button>
        </Modal>
      )}
    </>
  )
}
