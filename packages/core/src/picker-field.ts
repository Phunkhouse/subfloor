import {
  createDialog,
  type DialogController,
  type OpenChangeDetail,
} from './dialog'
import { createPopover } from './popover'

/**
 * What the date field and the time field share; not exported from the package. Each is a native
 * field, hidden behind a text field, with a button and a picker (R-64 to R-67, R-70 to R-73,
 * decisions 0015 and 0017).
 *
 * The native field keeps the value, checks `required`, `min` and `max`, and is what a form sends
 * and resets. This adds the rest, so without it the native field is simply there.
 *
 * - The picker is in a popover, or in a sheet on a device mainly used by touch, where a tap on the
 *   field opens it without the keyboard.
 * - Errors are shown on the text field. The browser cannot point at a hidden one, and moving the
 *   focus on from there left its message open in Firefox, over the form's button.
 */

export interface PickerFieldLabels {
  /** The button that opens the picker. */
  open: string
  /** The button that closes the sheet. */
  close: string
  /** Typed text that cannot be read; `{example}` becomes some that can. */
  invalid: string
}

/** What a picker shows. */
export interface PickerView<Labels> {
  language: string
  labels: Labels
  /** The native field's value, or ''. */
  selected: string
  min: string
  max: string
  /** Whether it may be empty. */
  optional: boolean
}

export interface Picker<Labels> {
  readonly element: HTMLElement
  /** Starts at the value, as it opens. */
  show(view: PickerView<Labels>): void
  /** Follows the field while it is open. */
  update(view: PickerView<Labels>): void
  focus(): void
  /** Ends what goes on without the user, such as waiting for the next day. */
  destroy?(): void
}

export interface PickerFieldKind<Labels extends PickerFieldLabels> {
  /** The native field's type. Also in the class names: `sf-date__text`. */
  type: 'date' | 'time'
  /** The attribute that finds the fields. Whole, so that `subfloor eject` can give a copy its own. */
  hook: string
  labels: Labels
  /** The paths of the button's icon. */
  icon: string
  /** The attributes of the root that change it, besides `data-labels`. */
  attributes: string[]
  /** Reads typed text; null when it cannot. */
  read(text: string, language: string): string | null
  /** Writes a value so that `read` can read it. */
  write(value: string, language: string): string
  /** The value that stands as the example in an error. */
  example(): string
  /** `choose` takes a value, or '' for none; unless told otherwise, it closes the picker. */
  createPicker(
    root: HTMLElement,
    choose: (value: string, done?: boolean) => void,
  ): Picker<Labels>
}

export interface PickerFieldController {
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

const icon = (path: string) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2"></path></svg>`

let count = 0

/** The functions of one kind of field. Each has its own list of live ones, to destroy them all. */
export function pickerFields<Labels extends PickerFieldLabels>(
  kind: PickerFieldKind<Labels>,
) {
  const controllers = new WeakMap<HTMLElement, PickerFieldController>()
  const live = new Set<PickerFieldController>()

  /** Adds the behaviour to a field, or returns the controller it already has. */
  const create = (root: HTMLElement): PickerFieldController | undefined => {
    const existing = controllers.get(root)
    if (existing) return existing
    const native = root.querySelector<HTMLInputElement>(
      `input[type="${kind.type}"]`,
    )
    if (!native) return undefined

    const abort = new AbortController()
    const on = { signal: abort.signal }
    let remove = () => {}
    let sync = () => {}
    const build = () =>
      ({ remove, sync } = enhance(kind, root, native, abort.signal))

    const controller: PickerFieldController = {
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

  return {
    create,
    init: (root: ParentNode): PickerFieldController[] =>
      [...root.querySelectorAll<HTMLElement>(`[${kind.hook}]`)].flatMap(
        (element) => create(element) ?? [],
      ),
    destroyAll() {
      for (const controller of [...live]) controller.destroy()
    },
  }
}

function enhance<Labels extends PickerFieldLabels>(
  kind: PickerFieldKind<Labels>,
  root: HTMLElement,
  native: HTMLInputElement,
  signal: AbortSignal,
): { sync: () => void; remove: () => void } {
  const on = { signal }
  const block = `sf-${kind.type}`
  const id = `${block}-${++count}`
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
  const ui = make('div', `${block}__ui`)
  const text = make('input', `sf-field__control ${block}__text`)
  text.type = 'text'
  text.autocomplete = 'off'
  text.id = `${id}-text`
  const open = make('button', `${block}__button`)
  open.type = 'button'
  open.innerHTML = icon(kind.icon)
  open.setAttribute('aria-haspopup', 'dialog')
  const message = make('p', `sf-field__error ${block}__error`)
  message.id = `${id}-error`
  message.setAttribute('role', 'alert')
  message.hidden = true
  const panel = make('div', `sf-popover ${block}__popover`)
  panel.id = `${id}-panel`
  panel.setAttribute('popover', 'auto')
  panel.setAttribute('role', 'dialog')
  ui.append(text, open, message, panel)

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

  /** What was typed and cannot be read, so the native field cannot have it. */
  let wrong: string | null = null
  /**
   * The native field's value as the user began to type, or null when all that was typed has been
   * read. Until then the text is theirs: a React parent renders for many reasons (R-207).
   */
  let typing: string | null = null
  /** Once the user has changed it, what is wrong is also shown below. */
  let changed = false

  const language = () =>
    root.closest<HTMLElement>('[lang]')?.lang || navigator.language
  const labels = (): Labels => {
    try {
      return {
        ...kind.labels,
        ...(JSON.parse(root.dataset.labels ?? '{}') as Partial<Labels>),
      }
    } catch {
      return kind.labels
    }
  }
  const view = (): PickerView<Labels> => ({
    language: language(),
    labels: labels(),
    selected: native.value,
    min: native.min,
    max: native.max,
    optional: !native.required,
  })
  const editable = () => !native.disabled && !native.readOnly

  const sync = () => {
    const words = labels()
    // Another value takes its place, and a field that cannot be changed shows what it has.
    if (native.value !== typing || !editable()) typing = null
    if (typing === null) {
      if (native.value) wrong = null
      const shown =
        wrong ?? (native.value && kind.write(native.value, language()))
      if (text.value !== shown) text.value = shown
    }

    // The project's own classes too, as it cannot see the native field.
    const classes = [...native.classList].filter(
      (name) => name !== `${block}__native`,
    )
    text.className = [...classes, `${block}__text`].join(' ')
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
    // On touch, the picker is the keyboard.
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
            kind.write(kind.example(), language()),
          )
        : // Chromium and WebKit also have a message for a valid time with limits over midnight.
          native.validity.valid
          ? ''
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
    if (panel.matches(':popover-open') || sheet?.element.open)
      picker.update(view())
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
    typing = null
    // Nothing was typed. A time's seconds are not shown, and would be lost.
    if (
      wrong === null &&
      native.value &&
      text.value === kind.write(native.value, language())
    )
      return
    const typed = text.value.trim()
    const value = typed === '' ? '' : kind.read(typed, language())
    wrong = value === null ? text.value : null
    // Not the value from before: a form that checks nothing would send it.
    set(value ?? '')
  }

  // The text field is the kit's own: a form around it hears of the native one only.
  text.addEventListener(
    'input',
    (event) => {
      event.stopPropagation()
      typing ??= native.value
    },
    on,
  )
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
        typing = null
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
    attributeFilter: ['data-labels', ...kind.attributes],
  })

  // --- The picker, in a popover or a sheet.

  let sheet: DialogController | null = null
  let close = () => {}
  const picker = kind.createPicker(root, (value, done = true) => {
    // It may have been closed to changes since the picker opened.
    if (!editable()) return close()
    wrong = null
    typing = null
    set(value)
    if (done) close()
  })
  const show = () => {
    const direction = getComputedStyle(root).direction
    picker.element.dir = direction
    picker.show(view())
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
      if (isOpen) picker.focus()
    },
    on,
  )
  panel.addEventListener(
    'beforetoggle',
    (event) => {
      if ((event as ToggleEvent).newState !== 'open') return
      panel.append(picker.element)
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

  const openSheet = () => {
    if (!sheet) {
      const dialog = make('dialog', `sf-dialog ${block}__sheet`)
      dialog.dataset.sfDialog = ''
      dialog.dataset.placement = 'bottom'
      dialog.setAttribute('aria-labelledby', `${id}-title`)
      const header = make('div', 'sf-dialog__header')
      const title = make('h2', 'sf-dialog__title')
      title.id = `${id}-title`
      // Not a `<form method="dialog">`: the field can be in a form of its own.
      const button = make('button', 'sf-dialog__close')
      button.type = 'button'
      button.innerHTML = icon('M6 6l12 12M18 6 6 18')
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
    element.querySelector('.sf-dialog__body')!.append(picker.element)
    show()
    close = () => void sheet?.close('api')
    sheet.open(text)
    picker.focus()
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
      picker.destroy?.()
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
