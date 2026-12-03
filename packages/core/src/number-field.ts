import {
  decimalsOf,
  formatNumber,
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
 * - leaving the field rounds the number to `data-decimals` and writes it in `data-locale`;
 * - text it cannot read, and a number outside `data-min` and `data-max`, make the field invalid
 *   (`setCustomValidity` and `aria-invalid`); they are kept, never changed;
 * - with `data-step`, it is a `spinbutton`: ↑ ↓ and Page Up and Page Down step it, and so do the
 *   optional − and + buttons (`[data-step="down"]`, `[data-step="up"]`), which take no focus and
 *   are `aria-disabled` at the ends.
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
  const min = numberOf(data.min)
  const max = numberOf(data.max)
  const step = numberOf(data.step)
  const decimals = decimalsOf(numberOf(data.decimals), step)
  const locale =
    data.locale || input.closest<HTMLElement>('[lang]')?.lang || undefined
  const format = (value: number) => formatNumber(value, { locale, decimals })
  const range: NumberRange | undefined = step ? { step, min, max } : undefined
  const down = root.querySelector<HTMLElement>('[data-step="down"]')
  const up = root.querySelector<HTMLElement>('[data-step="up"]')
  const abort = new AbortController()
  const on = { signal: abort.signal }

  if (range) {
    input.setAttribute('role', 'spinbutton')
    if (min !== undefined) input.setAttribute('aria-valuemin', String(min))
    if (max !== undefined) input.setAttribute('aria-valuemax', String(max))
  }

  const read = () => parseNumber(input.value)

  const rangeMessage = () => {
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
    const value = read()
    const unreadable = value !== null && Number.isNaN(value)
    const outside =
      value !== null &&
      !unreadable &&
      ((min !== undefined && value < min) || (max !== undefined && value > max))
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
    if (unreadable || outside || shown)
      input.setAttribute('aria-invalid', 'true')
    else input.removeAttribute('aria-invalid')

    if (range) {
      if (value === null || unreadable) {
        input.removeAttribute('aria-valuenow')
        input.removeAttribute('aria-valuetext')
      } else {
        input.setAttribute('aria-valuenow', String(value))
        input.setAttribute('aria-valuetext', input.value.trim())
      }
    }
    const locked = input.disabled || input.readOnly
    const known = value !== null && !unreadable
    const atMin = known && min !== undefined && value <= min
    const atMax = known && max !== undefined && value >= max
    for (const [button, end] of [
      [down, atMin],
      [up, atMax],
    ] as const) {
      if (!button) continue
      if (locked || end) button.setAttribute('aria-disabled', 'true')
      else button.removeAttribute('aria-disabled')
    }
  }

  const change = () => {
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }

  const stepBy = (by: number) => {
    if (!range || input.disabled || input.readOnly) return
    const before = read()
    const next = stepNumber(before, by, range)
    if (Number.isNaN(next) || next === before) return
    write(input, format(next))
    update()
    change()
  }

  input.addEventListener('input', update, on)

  // Leaving it: rounded and written in the locale. A number that rounding changed is a change.
  input.addEventListener(
    'blur',
    () => {
      const value = read()
      if (value === null || Number.isNaN(value)) return
      const text = format(value)
      if (text === input.value) return
      write(input, text)
      update()
      if (parseNumber(text) !== value) change()
    },
    on,
  )

  input.addEventListener(
    'keydown',
    (event) => {
      // Not while an input method composes text: its arrows choose among candidates.
      if (
        !range ||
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

  for (const [button, by] of [
    [down, -1],
    [up, 1],
  ] as const) {
    if (!button) continue
    // No focus move: a phone's keyboard stays closed, and focus stays where it was.
    button.addEventListener(
      'pointerdown',
      (event) => event.preventDefault(),
      on,
    )
    button.addEventListener(
      'click',
      () => {
        if (button.getAttribute('aria-disabled') === 'true') return
        stepBy(by)
      },
      on,
    )
  }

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
