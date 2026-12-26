import {
  decimalsOf,
  formatNumber,
  NUMBER_PATTERN,
  parseNumber,
  stepNumber,
  type NumberRange,
} from './numbers'

// The rules too, from here: an ejected adapter imports everything from this module.
export {
  decimalsOf,
  formatNumber,
  inputModeOf,
  parseNumber,
  NUMBER_PATTERN,
  type NumberFormat,
} from './numbers'

/**
 * The number field (`.sf-number[data-sf-number]` around a text input, decision 0022). A text input
 * with a decimal keyboard has none of `type="number"`'s gaps (the wheel, commas, `1e5`); this adds
 * what a text input does not do (R-102 to R-104, docs/SPEC.md):
 *
 * - leaving the field rounds the number to `data-decimals` and writes it in `data-locale`, but never
 *   rounds one out of range: 20.4 with `data-max` 20 would become a valid 20;
 * - text it cannot read, and a number outside `data-min` and `data-max`, make the field invalid
 *   (`setCustomValidity` and `aria-invalid`); they are kept, never changed;
 * - with `data-step`, it is a `spinbutton`: ↑ ↓ and Page Up and Page Down step it, and so do the
 *   optional − and + buttons (`[data-step="down"]`, `[data-step="up"]`), which take no focus and
 *   are `aria-disabled` at the ends;
 * - a change of these attributes, or of `disabled` and `readonly`, applies at once, and a form reset
 *   checks the number again (R-204);
 * - the kit's `pattern` is there only while the script is not: Safari takes a field whose pattern
 *   allows "1234" but no letters for a verification code field, and offers a saved code (R-217).
 *
 * `data-sf-numbers` on the root element, set here, shows the buttons: without the script they would
 * do nothing. It is not on the fields themselves, as React would find an attribute it did not render
 * there if this ran before it hydrates.
 */

export interface NumberFieldController {
  readonly input: HTMLInputElement
  /** The number in the field: `null` when it is empty, `NaN` when it cannot be read. */
  value(): number | null
  /** Writes a number (or empties the field) unless the text already means it. Sends no events. */
  setValue(value: number | null): void
  /** Removes the behaviour. */
  destroy(): void
}

const INVALID_MESSAGE = 'Enter a number.'
const fields = new WeakMap<HTMLElement, NumberFieldController>()
const live = new Set<NumberFieldController>()

/** What the field reads from its input, besides its text. */
const SETTINGS = [
  'data-min',
  'data-max',
  'data-step',
  'data-decimals',
  'data-locale',
  'data-invalid-message',
  'data-range-message',
  'disabled',
  'readonly',
  // Written here too. React sets or removes it with the page's own error.
  'aria-invalid',
]

/** Sets or removes an attribute, only when that changes it: the observer below would never rest. */
function attribute(element: Element, name: string, value: string | undefined) {
  if (value === undefined) element.removeAttribute(name)
  else if (element.getAttribute(name) !== value)
    element.setAttribute(name, value)
}

const numberOf = (text: string | undefined) => {
  if (text === undefined || text.trim() === '') return undefined
  const value = Number(text)
  return Number.isFinite(value) ? value : undefined
}

/** The browser's own setter: React replaces the one on the input to remember its value. */
function write(input: HTMLInputElement, text: string) {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set?.call(input, text)
}

/** Adds the behaviour to a number field, or returns the controller it already has. */
export function createNumberField(
  root: HTMLElement,
): NumberFieldController | undefined {
  const existing = fields.get(root)
  if (existing) return existing
  const input = root.querySelector<HTMLInputElement>('input')
  if (!input) return undefined
  // Shows the buttons (hidden without the script). Never removed: a later field needs it too.
  document.documentElement.dataset.sfNumbers = ''

  const data = input.dataset
  // Read each time: the page may change them (R-204).
  const settings = () => {
    const min = numberOf(data.min)
    const max = numberOf(data.max)
    const step = numberOf(data.step)
    const range: NumberRange | undefined = step ? { step, min, max } : undefined
    return { min, max, step, range }
  }
  const format = (value: number) =>
    formatNumber(value, {
      locale:
        data.locale || input.closest<HTMLElement>('[lang]')?.lang || undefined,
      decimals: decimalsOf(numberOf(data.decimals), settings().step),
    })
  const isOutside = (value: number) => {
    const { min, max } = settings()
    return (
      (min !== undefined && value < min) || (max !== undefined && value > max)
    )
  }
  const abort = new AbortController()
  const on = { signal: abort.signal }

  // From here `update` checks the text (R-217). A pattern of the page's own stays.
  const patterned = input.getAttribute('pattern') === NUMBER_PATTERN
  if (patterned) input.removeAttribute('pattern')

  const read = () => parseNumber(input.value)

  const rangeMessage = () => {
    const { min, max } = settings()
    const template =
      data.rangeMessage ??
      (min !== undefined && max !== undefined
        ? 'Enter a number from {min} to {max}.'
        : min !== undefined
          ? 'Enter {min} or more.'
          : 'Enter {max} or less.')
    return template
      .replace('{min}', min === undefined ? '' : format(min))
      .replace('{max}', max === undefined ? '' : format(max))
  }

  // Validity, the spinbutton's value and the buttons follow the text (R-103, R-104).
  const update = () => {
    const { min, max, range } = settings()
    const value = read()
    const unreadable = value !== null && Number.isNaN(value)
    const outside = value !== null && !unreadable && isOutside(value)
    input.setCustomValidity(
      unreadable
        ? (data.invalidMessage ?? INVALID_MESSAGE)
        : outside
          ? rangeMessage()
          : '',
    )
    // An error the page shows keeps it invalid, whatever the text.
    const shown = !!input
      .closest('.sf-field')
      ?.querySelector('.sf-field__error')
    attribute(
      input,
      'aria-invalid',
      unreadable || outside || shown ? 'true' : undefined,
    )

    const text = (n: number | undefined) =>
      n === undefined ? undefined : String(n)
    const known = value !== null && !unreadable
    if (range || input.getAttribute('role') === 'spinbutton') {
      attribute(input, 'role', range && 'spinbutton')
      attribute(input, 'aria-valuemin', range && text(min))
      attribute(input, 'aria-valuemax', range && text(max))
      attribute(
        input,
        'aria-valuenow',
        range && known ? text(value) : undefined,
      )
      attribute(
        input,
        'aria-valuetext',
        range && known ? input.value.trim() : undefined,
      )
    }
    const locked = input.disabled || input.readOnly
    const atMin = known && min !== undefined && value <= min
    const atMax = known && max !== undefined && value >= max
    for (const [step, end] of [
      ['down', atMin],
      ['up', atMax],
    ] as const) {
      const button = root.querySelector(`[data-step="${step}"]`)
      if (button)
        attribute(button, 'aria-disabled', locked || end ? 'true' : undefined)
    }
  }

  const change = () => {
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }

  const stepBy = (by: number) => {
    const { range } = settings()
    if (!range || input.disabled || input.readOnly) return
    const before = read()
    const next = stepNumber(before, by, range)
    if (Number.isNaN(next) || next === before) return
    write(input, format(next))
    update()
    change()
  }

  input.addEventListener('input', update, on)

  // Leaving it: rounded and written in the locale. A number that rounding changed is a change. One
  // out of range is not rounded: that could pull it into range, and send what nobody typed (R-103).
  input.addEventListener(
    'blur',
    () => {
      const value = read()
      if (value === null || Number.isNaN(value)) return
      const text = format(value)
      if (text === input.value) return
      const changed = parseNumber(text) !== value
      if (changed && isOutside(value)) return
      write(input, text)
      update()
      if (changed) change()
    },
    on,
  )

  input.addEventListener(
    'keydown',
    (event) => {
      // Not while an input method composes text: its arrows choose among candidates.
      if (
        !settings().range ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return
      const by = {
        ArrowUp: 1,
        ArrowDown: -1,
        PageUp: 10,
        PageDown: -10,
      }[event.key]
      if (by === undefined) return
      event.preventDefault()
      stepBy(by)
    },
    on,
  )

  // On the root: React may render the buttons later.
  const buttonOf = (event: Event) =>
    (event.target as Element).closest<HTMLElement>(
      '[data-step="down"], [data-step="up"]',
    )
  // No focus move: a phone's keyboard stays closed, and focus stays where it was.
  root.addEventListener(
    'pointerdown',
    (event) => {
      if (buttonOf(event)) event.preventDefault()
    },
    on,
  )
  root.addEventListener(
    'click',
    (event) => {
      const button = buttonOf(event)
      if (!button || button.getAttribute('aria-disabled') === 'true') return
      stepBy(button.dataset.step === 'up' ? 1 : -1)
    },
    on,
  )

  // The form's values are back only after the event, and a later listener may still cancel it.
  document.addEventListener(
    'reset',
    (event) => {
      if (event.target !== input.form) return
      setTimeout(() => {
        if (!event.defaultPrevented && !abort.signal.aborted) update()
      })
    },
    on,
  )

  // Limits, step, locale and decimals that change on the page (R-204), before the next paint.
  const observer = new MutationObserver((records) => {
    const rewrite = records.some(
      ({ attributeName }) =>
        attributeName === 'data-locale' || attributeName === 'data-decimals',
    )
    // Not while it is being typed, and never to another number: leaving the field rounds it.
    const value = read()
    if (rewrite && value !== null && document.activeElement !== input) {
      const text = format(value)
      if (text !== input.value && parseNumber(text) === value)
        write(input, text)
    }
    update()
  })
  observer.observe(input, { attributes: true, attributeFilter: SETTINGS })
  // The buttons come and go.
  observer.observe(root, { childList: true })

  update()

  const controller: NumberFieldController = {
    input,
    value: read,
    setValue(value) {
      const now = read()
      if (value === null ? now === null : now === value) return
      write(input, value === null ? '' : format(value))
      update()
    },
    destroy() {
      abort.abort()
      observer.disconnect()
      if (patterned) input.setAttribute('pattern', NUMBER_PATTERN)
      fields.delete(root)
      live.delete(controller)
    },
  }
  fields.set(root, controller)
  live.add(controller)
  return controller
}

/** Adds the behaviour to every `[data-sf-number]` under `root`. Safe to call again. */
export function initNumberFields(
  root: ParentNode = document,
): NumberFieldController[] {
  return [...root.querySelectorAll<HTMLElement>('[data-sf-number]')]
    .map((element) => createNumberField(element))
    .filter((controller) => controller !== undefined)
}

/** Removes the behaviour from every number field (before a client-side page swap, for example). */
export function destroyNumberFields(): void {
  for (const controller of [...live]) controller.destroy()
}
