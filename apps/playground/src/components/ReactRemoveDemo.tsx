import { Modal, Sidepanel } from '@subfloor/react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type Shown = 'modal' | 'heading' | 'beside' | null

/**
 * R-97 (SUB-48): dialogs that are removed while open, as when a route closes a panel. Removing
 * gives focus back only if it was lost: to `returnFocus` (the heading) or the opener. When the page
 * has already put focus elsewhere (its next stop, from a layout effect), it stays there.
 */
export default function ReactRemoveDemo() {
  const [shown, setShown] = useState<Shown>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const stop = useRef<HTMLButtonElement>(null)
  const moveOn = useRef(false)

  // For the tests: React has hydrated everything here.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  // The page's own choice after removing the panel, made in the same commit (as `autoFocus` would).
  useLayoutEffect(() => {
    if (shown !== null || !moveOn.current) return
    moveOn.current = false
    stop.current?.focus()
  }, [shown])

  const remove = (moving: boolean) => {
    moveOn.current = moving
    setShown(null)
  }
  const content: ReactNode = (
    <>
      <p>Removing it skips the closing, as a route change would.</p>
      <button type="button" id="rm-remove" onClick={() => remove(false)}>
        Remove it
      </button>{' '}
      <button type="button" id="rm-remove-moved" onClick={() => remove(true)}>
        Remove it, and go to the next stop
      </button>
    </>
  )
  const close = (next: boolean) => {
    if (!next) setShown(null)
  }

  return (
    <section ref={section} className="demo" aria-label="Removed while open">
      <h3 id="rm-heading" ref={heading} tabIndex={-1}>
        Removed while open
      </h3>
      <button
        type="button"
        id="rm-open-modal"
        onClick={() => setShown('modal')}
      >
        Open a modal
      </button>{' '}
      <button
        type="button"
        id="rm-open-heading"
        onClick={() => setShown('heading')}
      >
        Open one that gives focus to the heading
      </button>{' '}
      <button
        type="button"
        id="rm-open-beside"
        onClick={() => setShown('beside')}
      >
        Open one beside the page
      </button>{' '}
      <button type="button" id="rm-stop" ref={stop}>
        The next stop
      </button>
      {shown === 'modal' && (
        <Modal id="rm-dialog" title="Order" open onOpenChange={close}>
          {content}
        </Modal>
      )}
      {shown === 'heading' && (
        <Modal
          id="rm-dialog"
          title="Order"
          open
          onOpenChange={close}
          returnFocus={() => heading.current}
        >
          {content}
        </Modal>
      )}
      {shown === 'beside' && (
        <Sidepanel
          id="rm-dialog"
          title="Order"
          inlineAt="(min-width: 0px)"
          open
          onOpenChange={close}
        >
          {content}
        </Sidepanel>
      )}
    </section>
  )
}
