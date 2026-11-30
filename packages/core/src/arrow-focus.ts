/**
 * WebKit drops `:focus-visible` from a radio button that an arrow key focused. The kit draws the
 * focus rings of its radio buttons itself, so the ring would be lost (R-37, R-57). This marks such
 * a radio button with `data-sf-focus` until it loses focus; the CSS draws the ring for both.
 */

const RADIO = 'input[type="radio"]:is(.sf-segmented__input, .sf-choice__input)'

let listening = false

/** Starts the one set of listeners, for every radio button of the kit. Safe to call again. */
export function keepArrowFocus(): void {
  if (listening || typeof document === 'undefined') return
  listening = true
  let arrow = false
  const isRadio = (target: EventTarget | null): target is HTMLInputElement =>
    target instanceof HTMLInputElement && target.matches(RADIO)

  document.addEventListener(
    'keydown',
    (event) => {
      arrow = event.key.startsWith('Arrow') && isRadio(event.target)
    },
    true,
  )
  // Focus that comes later, by a press or from a script, was not moved by that key.
  for (const type of ['keyup', 'pointerdown'])
    document.addEventListener(type, () => (arrow = false), true)
  document.addEventListener('focusin', (event) => {
    if (arrow && isRadio(event.target)) event.target.dataset.sfFocus = ''
  })
  document.addEventListener('focusout', (event) => {
    if (isRadio(event.target)) delete event.target.dataset.sfFocus
  })
}
