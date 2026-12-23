/**
 * Whether Astro's client router moves an element to the new page: it is inside a
 * `transition:persist` element that the new page has too.
 */
function stays(element: Element, event: Event): boolean {
  const name = 'data-astro-transition-persist'
  const { newDocument } = event as Event & { newDocument?: Document }
  for (
    let kept = element.closest(`[${name}]`);
    kept;
    kept = kept.parentElement?.closest(`[${name}]`) ?? null
  )
    if (
      newDocument?.querySelector(
        `[${name}="${CSS.escape(kept.getAttribute(name)!)}"]`,
      )
    )
      return true
  return false
}

/**
 * In `astro:before-swap`: removes the behaviour of an element that leaves with the page. One that
 * stays keeps it, as a React island would not know that it was gone (R-213). It only closes, if it
 * is in the top layer: Safari cannot move an element without taking it out of there, which would
 * leave a dialog open but dead.
 */
export function release(
  one: { destroy(): void },
  element: HTMLElement,
  event: Event,
): void {
  if (!stays(element, event)) one.destroy()
  else if (element instanceof HTMLDialogElement) {
    if (!element.matches(':modal')) return
    element.close()
    // The browser's own event comes after the swap, when the page has another scroll position.
    element.dispatchEvent(new Event('close'))
  } else if (element.popover && element.matches(':popover-open'))
    element.hidePopover()
}
