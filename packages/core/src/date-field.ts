import { createCalendar, type CalendarLabels } from './calendar'
import { parseDay, weekStartOf, writeDay } from './dates'
import {
  createDialog,
  type DialogController,
  type OpenChangeDetail,
} from './dialog'
import { createPopover } from './popover'

/**
 * A date field (`[data-sf-date]`) around a native `<input type="date">` (R-64 to R-69, decision
 * 0015). Browsers draw their own calendar, format and empty state, and none can be styled.
 *
 * The native field stays, hidden behind a text field: it keeps the value (`2026-11-30`), checks
 * `required`, `min` and `max`, and is what a form sends and resets. This script adds the text
 * field, its button and the calendar, so without it the native field is simply there.
 *
 * - The calendar is in a popover, or in a sheet on a device mainly used by touch, where a tap on
 *   the field opens it without the keyboard.
 * - Errors are shown on the text field. The browser cannot point at a hidden one, and moving the
 *   focus on from there left its message open in Firefox, over the form's button.
 */

export interface DateFieldLabels extends CalendarLabels {
  /** The button that opens the calendar. */
  open: string
  /** The button that closes the sheet. */
  close: string
  /** Typed text that is no date; `{example}` becomes one, as the field reads it. */
  invalid: string
}

export const DATE_FIELD_LABELS: DateFieldLabels = {
  open: 'Choose a date',
  close: 'Close',
  previous: 'Previous month',
  next: 'Next month',
  today: 'Today',
  clear: 'Clear',
  invalid: 'Enter a date such as {example}.',
}

export interface DateFieldController {
  readonly element: HTMLElement
  /**
   * Shows the native field's value, limits and state again. Call it after a script set its `value`
   * or the page's language changed. It follows attributes, the form's reset, and `input` and
   * `change` events of the native field itself.
   */
  sync(): void
  /** Removes what the script added; the native field is shown again. */
  destroy(): void
}

/** What the text field takes over from the native one. */
const COPIED = [
  'aria-describedby',
  'aria-invalid',
  'aria-label',
  'form',
  'placeholder',
]

const CALENDAR_ICON =
  '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2"></path></svg>'
const CLOSE_ICON =
  '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2"></path></svg>'

const controllers = new WeakMap<HTMLElement, DateFieldController>()
const live = new Set<DateFieldController>()
let count = 0

/** Adds the behaviour to a date field, or returns the controller it already has. */
export function createDateField(
  root: HTMLElement,
): DateFieldController | undefined {
  const existing = controllers.get(root)
  if (existing) return existing
  const native = root.querySelector<HTMLInputElement>('input[type="date"]')
  if (!native) return undefined

  const abort = new AbortController()
  const on = { signal: abort.signal }
  let remove = () => {}
  let sync = () => {}
  const build = () => ({ remove, sync } = enhance(root, native, abort.signal))

  const controller: DateFieldController = {
    element: root,
    sync: () => sync(),
    destroy() {
      abort.abort()
      remove()
      controllers.delete(root)
      live.delete(controller)
    },
  }
  controllers.set(root, controller)
  live.add(controller)
  // Someone is using the native field, or its picker: not under their hands.
  if (document.activeElement === native)
    native.addEventListener('blur', build, { ...on, once: true })
  else build()
  return controller
}

function enhance(
  root: HTMLElement,
  native: HTMLInputElement,
  signal: AbortSignal,
): { sync: () => void; remove: () => void } {
  const on = { signal }
  const id = `sf-date-${++count}`
  const anchor = `--sf-anchor-${id}`
  const touch = matchMedia('(pointer: coarse)')

  const make = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className: string,
  ) => {
    const created = document.createElement(tag)
    created.className = className
    return created
  }
  const ui = make('div', 'sf-date__ui')
  const text = make('input', 'sf-field__control sf-date__text')
  text.type = 'text'
  text.autocomplete = 'off'
  text.id = `${id}-text`
  const open = make('button', 'sf-date__button')
  open.type = 'button'
  open.innerHTML = CALENDAR_ICON
  open.setAttribute('aria-haspopup', 'dialog')
  const message = make('p', 'sf-field__error sf-date__error')
  message.id = `${id}-error`
  message.setAttribute('role', 'alert')
  message.hidden = true
  const panel = make('div', 'sf-popover sf-date__popover')
  panel.id = `${id}-panel`
  panel.setAttribute('popover', 'auto')
  panel.setAttribute('role', 'dialog')
  // Only for Firefox, which misplaces a popover whose parent has another direction than the page.
  // It needs a box of its own: neither `dir` on the panel nor `display: contents` is enough.
  const place = make('div', 'sf-date__place')
  place.append(panel)
  ui.append(text, open, message, place)

  root.style.setProperty('anchor-name', anchor)
  panel.style.setProperty('position-anchor', anchor)

  const before = {
    tabindex: native.getAttribute('tabindex'),
    hidden: native.getAttribute('aria-hidden'),
  }
  native.tabIndex = -1
  native.setAttribute('aria-hidden', 'true')
  root.append(ui)
  root.dataset.enhanced = ''

  /** What was typed and is no date, so the native field cannot have it. */
  let wrong: string | null = null
  /** Once the user has changed it, what is wrong is also shown below. */
  let changed = false

  const language = () =>
    root.closest<HTMLElement>('[lang]')?.lang || navigator.language
  const labels = (): DateFieldLabels => {
    try {
      return {
        ...DATE_FIELD_LABELS,
        ...(JSON.parse(
          root.dataset.labels ?? '{}',
        ) as Partial<DateFieldLabels>),
      }
    } catch {
      return DATE_FIELD_LABELS
    }
  }
  const weekStart = () => {
    const own = Number(root.dataset.weekStart)
    return own >= 1 && own <= 7 ? own : weekStartOf(language())
  }
  const editable = () => !native.disabled && !native.readOnly

  const sync = () => {
    const words = labels()
    if (native.value) wrong = null
    const shown = wrong ?? (native.value && writeDay(native.value, language()))
    if (text.value !== shown) text.value = shown

    // The project's own classes too, as it cannot see the native field.
    const classes = [...native.classList].filter(
      (name) => name !== 'sf-date__native',
    )
    text.className = [...classes, 'sf-date__text'].join(' ')
    for (const name of COPIED) {
      const value = native.getAttribute(name)
      if (value === null) text.removeAttribute(name)
      else text.setAttribute(name, value)
    }
    // Its label names it, also when hidden. `for` stays with the native field, whose id it has.
    const names = [...(native.labels ?? [])].map(
      (label, i) => (label.id ||= `${id}-label${i || ''}`),
    )
    const labelledBy =
      native.getAttribute('aria-labelledby') ??
      // As on the native field, its own name comes before its label.
      (native.getAttribute('aria-label') ? '' : names.join(' '))
    if (labelledBy) text.setAttribute('aria-labelledby', labelledBy)
    else text.removeAttribute('aria-labelledby')
    text.setAttribute('aria-required', String(native.required))
    text.disabled = native.disabled
    text.readOnly = native.readOnly
    // On touch, the calendar is the keyboard.
    text.inputMode = touch.matches ? 'none' : ''
    open.disabled = !editable()
    open.setAttribute('aria-label', words.open)
    panel.setAttribute('aria-label', words.open)

    const limits =
      native.validity.rangeUnderflow || native.validity.rangeOverflow
    const problem =
      wrong !== null
        ? words.invalid.replace(
            '{example}',
            writeDay(`${new Date().getFullYear()}-12-31`, language()),
          )
        : native.validationMessage
    text.setCustomValidity(native.willValidate ? problem : '')
    const visible = editable() && changed && (wrong !== null || limits)
    message.hidden = !visible
    if (message.textContent !== (visible ? problem : ''))
      message.textContent = visible ? problem : ''
    if (visible) {
      text.setAttribute('aria-invalid', 'true')
      text.setAttribute(
        'aria-describedby',
        [native.getAttribute('aria-describedby'), message.id]
          .filter(Boolean)
          .join(' '),
      )
    }
  }

  /** While the native field's events are our own. */
  let setting = false
  /** Changes the value, as if the user had changed the native field. */
  const set = (value: string) => {
    changed = true
    if (native.value !== value) {
      // The browser's own setter, so React sees a change (see clear-button.ts).
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set?.call(native, value)
      setting = true
      native.dispatchEvent(new Event('input', { bubbles: true }))
      native.dispatchEvent(new Event('change', { bubbles: true }))
      setting = false
    }
    sync()
  }

  /** Reads what was typed: on Enter, and when the field is left. */
  const read = () => {
    const typed = text.value.trim()
    const day = typed === '' ? '' : parseDay(typed, language())
    wrong = day === null ? text.value : null
    // Not the day from before: a form that checks nothing would send it.
    set(day ?? '')
  }

  // The text field is the kit's own: a form around it hears of the native one only.
  text.addEventListener('input', (event) => event.stopPropagation(), on)
  text.addEventListener(
    'change',
    (event) => {
      event.stopPropagation()
      read()
    },
    on,
  )

  // Scripts and labels that focus the native field mean this one. A label is stopped at the press:
  // it would open the picker of a phone.
  native.addEventListener('focus', () => text.focus(), on)
  document.addEventListener(
    'click',
    (event) => {
      const label =
        event.target instanceof Element ? event.target.closest('label') : null
      if (!label || label.control !== native || event.defaultPrevented) return
      event.preventDefault()
      if (!native.disabled) text.focus()
    },
    on,
  )
  // Something else filled it in, such as the browser or a script.
  for (const type of ['input', 'change'])
    native.addEventListener(
      type,
      () => {
        if (setting) return
        // A handler further out may give the old value back, as React does for its parent.
        setTimeout(() => {
          if (!signal.aborted) sync()
        })
      },
      on,
    )
  // Its message is the text field's (`sync`).
  native.addEventListener('invalid', (event) => event.preventDefault(), on)
  document.addEventListener(
    'reset',
    (event) => {
      if (event.target !== native.form) return
      // The form's values are back only after the event.
      setTimeout(() => {
        if (event.defaultPrevented || signal.aborted) return
        wrong = null
        changed = false
        sync()
      })
    },
    on,
  )
  const observer = new MutationObserver(sync)
  observer.observe(native, { attributes: true })
  observer.observe(root, {
    attributes: true,
    attributeFilter: ['data-labels', 'data-week-start'],
  })

  // --- The calendar, in a popover or a sheet.

  let close = () => {}
  const calendar = createCalendar((day) => {
    wrong = null
    set(day)
    close()
  })
  const show = () => {
    const words = labels()
    const direction = getComputedStyle(root).direction
    calendar.element.dir = direction
    // The popover's sides are those of the page, whose direction is that of its body.
    const around = getComputedStyle(document.body).direction
    place.dir = around
    panel.dataset.placement =
      direction === around ? 'bottom-start' : 'bottom-end'
    calendar.show({
      language: language(),
      weekStart: weekStart(),
      labels: words,
      selected: native.value,
      min: native.min,
      max: native.max,
      clearable: !native.required && native.value !== '',
    })
  }

  const popover = createPopover(panel)
  let focusBack = false
  panel.addEventListener(
    'sf:open-change',
    (event) => {
      const { open: isOpen, reason } = (
        event as CustomEvent<OpenChangeDetail<string>>
      ).detail
      focusBack = !isOpen && (reason === 'escape' || reason === 'select')
      if (isOpen) calendar.focus()
    },
    on,
  )
  panel.addEventListener(
    'beforetoggle',
    (event) => {
      if ((event as ToggleEvent).newState !== 'open') return
      panel.append(calendar.element)
      show()
      close = () => popover.hide('select')
    },
    on,
  )
  // After the popover's own step, which gives focus to the button.
  panel.addEventListener(
    'toggle',
    () => {
      if (focusBack) text.focus()
      focusBack = false
    },
    on,
  )

  let sheet: DialogController | null = null
  const openSheet = () => {
    if (!sheet) {
      const dialog = make('dialog', 'sf-dialog sf-date__sheet')
      dialog.dataset.sfDialog = ''
      dialog.dataset.placement = 'bottom'
      dialog.setAttribute('aria-labelledby', `${id}-title`)
      const header = make('div', 'sf-dialog__header')
      const title = make('h2', 'sf-dialog__title')
      title.id = `${id}-title`
      // Not a `<form method="dialog">`: the field can be in a form of its own.
      const button = make('button', 'sf-dialog__close')
      button.type = 'button'
      button.innerHTML = CLOSE_ICON
      button.addEventListener('click', () => void sheet?.close('button'))
      header.append(title, button)
      dialog.append(header, make('div', 'sf-dialog__body'))
      ui.append(dialog)
      sheet = createDialog(dialog)
    }
    const { element } = sheet
    const words = labels()
    const name = (native.labels?.[0]?.textContent ?? '').trim()
    element.querySelector('.sf-dialog__title')!.textContent =
      name || native.getAttribute('aria-label') || words.open
    element
      .querySelector('.sf-dialog__close')!
      .setAttribute('aria-label', words.close)
    element.querySelector('.sf-dialog__body')!.append(calendar.element)
    show()
    close = () => void sheet?.close('api')
    sheet.open(text)
    calendar.focus()
  }

  const setMode = () => {
    popover.hide('api')
    void sheet?.close('api')
    // The browser's own button for a popover: a press on it while open closes it for good.
    if (touch.matches) open.removeAttribute('popovertarget')
    else open.setAttribute('popovertarget', panel.id)
    sync()
  }
  touch.addEventListener('change', setMode, on)
  open.addEventListener(
    'click',
    () => {
      if (touch.matches) openSheet()
    },
    on,
  )
  text.addEventListener(
    'click',
    () => {
      if (touch.matches && editable()) openSheet()
    },
    on,
  )
  text.addEventListener(
    'keydown',
    (event) => {
      // As in the browsers' own fields.
      if (event.key !== 'ArrowDown' || !event.altKey || !editable()) return
      event.preventDefault()
      read()
      if (touch.matches) openSheet()
      else popover.show(open)
    },
    on,
  )
  setMode()

  return {
    sync,
    remove() {
      observer.disconnect()
      popover.destroy()
      sheet?.destroy()
      ui.remove()
      delete root.dataset.enhanced
      root.style.removeProperty('anchor-name')
      for (const [name, value] of [
        ['tabindex', before.tabindex],
        ['aria-hidden', before.hidden],
      ] as const)
        if (value === null) native.removeAttribute(name)
        else native.setAttribute(name, value)
    },
  }
}

/** Adds the behaviour to every `[data-sf-date]` under `root`. Safe to call again. */
export function initDateFields(
  root: ParentNode = document,
): DateFieldController[] {
  return [...root.querySelectorAll<HTMLElement>('[data-sf-date]')].flatMap(
    (element) => createDateField(element) ?? [],
  )
}

/** Removes the behaviour from every date field (before a client-side page swap, for example). */
export function destroyDateFields(): void {
  for (const controller of [...live]) controller.destroy()
}
