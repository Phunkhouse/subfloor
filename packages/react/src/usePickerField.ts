import { useLayoutEffect, useRef } from 'react'

interface Controller {
  sync(): void
  destroy(): void
}

/**
 * Hands the root of a date or time field to the core, and lets it follow React. `create` must stay
 * the same function. Returns the ref of the root.
 */
export function usePickerField(
  create: (root: HTMLElement) => Controller | undefined,
) {
  const root = useRef<HTMLDivElement>(null)
  const controller = useRef<Controller | undefined>(undefined)
  const mounted = useRef(false)

  useLayoutEffect(() => {
    if (!root.current) return
    mounted.current = true
    const created = create(root.current)
    controller.current = created
    // A parent may give its value back instead of an early one, in `useFieldValue`'s microtask.
    queueMicrotask(() => created?.sync())
    return () => {
      mounted.current = false
      // Strict Mode cleans up and sets up again at once: destroy only if it stays unmounted.
      queueMicrotask(() => {
        if (!mounted.current) created?.destroy()
      })
    }
  }, [create])
  // After every render: React sets a value without an event. React 19.3 also sets the field's
  // `name` and `type` again each time, which the core notices, but that is not to rely on.
  useLayoutEffect(() => controller.current?.sync())

  return root
}
