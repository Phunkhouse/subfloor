import { isAllowed, minutesOf, partsOf, toTime, writeHour } from './times'

/**
 * An hour and a minute to choose, each from its own list, for the time field; not exported from the
 * package. Two listboxes (R-74): one option of each can be reached with Tab, and the arrows move
 * from there. Moving chooses nothing.
 *
 * An hour is taken at once, so that closing never loses it, and leads on to the minutes; a minute
 * ends the choice. It only shows a time and tells what was chosen, as the calendar does with days.
 */

export interface TimeListsLabels {
  hour: string
  minute: string
  clear: string
}

export interface TimeListsView {
  language: string
  labels: TimeListsLabels
  /** The selected time, or ''. */
  selected: string
  min: string
  max: string
  minuteStep: number
  /** Whether it may be empty; only then is there room for the button that clears it. */
  optional: boolean
}

export interface TimeLists {
  readonly element: HTMLElement
  /** Fills the lists, with the hour to focus: the selected one, or the nearest to now. */
  show(view: TimeListsView): void
  /** Shows another time, other limits or another step, without moving the focus. */
  update(view: TimeListsView): void
  /** Focuses the hour that Tab reaches, with both lists scrolled to theirs. */
  focus(): void
}

interface Option {
  element: HTMLButtonElement
  value: number
}

const element = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
): HTMLElementTagNameMap[K] => {
  const created = document.createElement(tag)
  created.className = className
  return created
}

let count = 0

/** `choose` gets the time, or '' for none, and whether that ends the choice. */
export function createTimeLists(
  choose: (time: string, done: boolean) => void,
): TimeLists {
  const id = `sf-time-lists-${++count}`
  const root = element('div', 'sf-time-lists')
  const columns = element('div', 'sf-time-lists__columns')
  const column = (name: string) => {
    const box = element('div', 'sf-time-lists__column')
    const title = element('div', 'sf-time-lists__title')
    title.id = `${id}-${name}`
    const list = element('div', 'sf-time-lists__list')
    list.setAttribute('role', 'listbox')
    list.setAttribute('aria-labelledby', title.id)
    list.dataset.list = name
    box.append(title, list)
    columns.append(box)
    return { title, list, options: [] as Option[] }
  }
  type Column = ReturnType<typeof column>
  const hours = column('hour')
  const minutes = column('minute')
  const footer = element('div', 'sf-time-lists__footer')
  const clear = element('button', 'sf-time-lists__action')
  clear.type = 'button'
  footer.append(clear)
  root.append(columns, footer)

  let view: TimeListsView

  const allowed = (hour: number, minute: number) =>
    isAllowed(toTime(hour, minute), view.min, view.max)
  const isUsable = ({ element }: Option) =>
    element.getAttribute('aria-disabled') !== 'true'
  const stopOf = ({ options }: Column) =>
    options.find(({ element }) => element.tabIndex === 0)

  const optionOf = (value: number, words: string): Option => {
    const option = element('button', 'sf-time-lists__option')
    option.type = 'button'
    option.setAttribute('role', 'option')
    option.dataset.value = String(value)
    option.textContent = words
    return { element: option, value }
  }
  const twoDigits = (minute: number) => String(minute).padStart(2, '0')
  const fill = (target: Column, options: Option[]) => {
    target.options = options
    target.list.replaceChildren(...options.map(({ element }) => element))
  }
  const minutesFor = (next: TimeListsView) =>
    minutesOf(next.minuteStep, partsOf(next.selected)?.minute)

  /**
   * Gives the open list of minutes others, for another time or step (R-208). Those that stay are not
   * touched, which would drop the focus, and the list keeps its place under the user's eyes.
   * Returns whether the one with the focus has gone.
   */
  const refill = (values: number[]) => {
    const { list, options } = minutes
    if (
      values.length === options.length &&
      values.every((value, i) => options[i]!.value === value)
    )
      return false
    const kept = options.filter(({ value }) => values.includes(value))
    const seen = kept.find(({ element }) => element.offsetTop >= list.scrollTop)
    const place = seen && seen.element.offsetTop - list.scrollTop
    let lost = false
    for (const option of options)
      if (!kept.includes(option)) {
        lost ||= option.element === document.activeElement
        option.element.remove()
      }
    minutes.options = values.map(
      (value) =>
        kept.find((option) => option.value === value) ??
        optionOf(value, twoDigits(value)),
    )
    minutes.options.forEach(({ element }, i) => {
      const there = list.children[i]
      if (there !== element) list.insertBefore(element, there ?? null)
    })
    if (seen) list.scrollTop = seen.element.offsetTop - place!
    return lost
  }

  /** The states of one list, and the option that Tab reaches. */
  const mark = (
    target: Column,
    selected: number | undefined,
    usable: (value: number) => boolean,
    near: number,
  ) => {
    for (const { element, value } of target.options) {
      element.setAttribute('aria-selected', String(value === selected))
      // Not `disabled`: that would drop the focus of one that has just been chosen.
      if (usable(value)) element.removeAttribute('aria-disabled')
      else element.setAttribute('aria-disabled', 'true')
    }
    const nearest = target.options
      .filter(isUsable)
      .sort((a, b) => Math.abs(a.value - near) - Math.abs(b.value - near))
    const stop =
      target.options.find(
        (option) => option.element === document.activeElement,
      ) ??
      target.options.find(({ value }) => value === selected) ??
      nearest[0] ??
      target.options[0]
    for (const option of target.options)
      option.element.tabIndex = option === stop ? 0 : -1
  }

  const update = (next: TimeListsView) => {
    view = next
    // Before the hours, which can be chosen by the minutes in the list.
    const lost = refill(minutesFor(next))
    const { labels } = view
    const time = partsOf(view.selected)
    hours.title.textContent = labels.hour
    minutes.title.textContent = labels.minute
    // Only by the minutes in the list: one between two steps, such as 9:03, can still be typed.
    mark(
      hours,
      time?.hour,
      (hour) => minutes.options.some(({ value }) => allowed(hour, value)),
      new Date().getHours(),
    )
    // Without an hour, a minute would be a guess.
    mark(
      minutes,
      time?.minute,
      (minute) => !!time && allowed(time.hour, minute),
      0,
    )
    clear.textContent = labels.clear
    clear.hidden = !time
    footer.hidden = !view.optional
    const stop = lost && stopOf(minutes)
    if (stop) focusOption(minutes, stop)
  }

  /** Scrolls only the list: `scrollIntoView` could also move the page. */
  const reveal = ({ list }: Column, { element }: Option, centre: boolean) => {
    const top = element.offsetTop
    const bottom = top + element.offsetHeight
    if (centre) list.scrollTop = (top + bottom - list.clientHeight) / 2
    else if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight
  }

  const focusOption = (target: Column, option: Option, centre = false) => {
    for (const other of target.options)
      other.element.tabIndex = other === option ? 0 : -1
    option.element.focus({ preventScroll: true })
    reveal(target, option, centre)
  }

  const chooseHour = (hour: number) => {
    const near = partsOf(view.selected)?.minute ?? 0
    const minute = minutes.options
      .map(({ value }) => value)
      .filter((value) => allowed(hour, value))
      .sort((a, b) => Math.abs(a - near) - Math.abs(b - near))[0]
    if (minute === undefined) return
    choose(toTime(hour, minute), false)
    // Whatever the field now has: a React parent may have kept its value.
    const stop = stopOf(minutes)
    if (stop && isUsable(stop)) focusOption(minutes, stop, true)
  }

  for (const target of [hours, minutes]) {
    const other = target === hours ? minutes : hours
    target.list.addEventListener('click', (event) => {
      const option = target.options.find(
        ({ element }) =>
          event.target instanceof Node && element.contains(event.target),
      )
      if (!option || !isUsable(option)) return
      if (target === hours) return chooseHour(option.value)
      const time = partsOf(view.selected)
      if (time) choose(toTime(time.hour, option.value), true)
    })

    target.list.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)
        return
      const usable = target.options.filter(isUsable)
      const at = target.options.findIndex(
        ({ element }) => element === document.activeElement,
      )
      // From one that cannot be chosen too: to the next that can.
      const before = target.options.slice(0, Math.max(at, 0)).filter(isUsable)
      const after = target.options.slice(at + 1).filter(isUsable)
      const rtl = getComputedStyle(target.list).direction === 'rtl'
      const across = target === hours ? !rtl : rtl
      switch (event.key) {
        case 'ArrowUp':
        case 'ArrowDown':
        case 'Home':
        case 'End': {
          event.preventDefault()
          const option = {
            ArrowUp: before.at(-1),
            ArrowDown: after[0],
            Home: usable[0],
            End: usable.at(-1),
          }[event.key]
          if (option) focusOption(target, option)
          break
        }
        case 'ArrowLeft':
        case 'ArrowRight': {
          event.preventDefault()
          const stop = stopOf(other)
          if ((event.key === 'ArrowRight') === across && stop && isUsable(stop))
            focusOption(other, stop)
          break
        }
      }
    })
  }
  clear.addEventListener('click', () => choose('', true))

  return {
    element: root,
    show(next) {
      fill(
        hours,
        Array.from({ length: 24 }, (_, hour) =>
          optionOf(hour, writeHour(hour, next.language)),
        ),
      )
      fill(
        minutes,
        minutesFor(next).map((minute) => optionOf(minute, twoDigits(minute))),
      )
      update(next)
      // The browser focuses it as it opens what the lists are in, before any other key.
      stopOf(hours)?.element.setAttribute('autofocus', '')
    },
    update,
    focus() {
      const minute = stopOf(minutes)
      if (minute) reveal(minutes, minute, true)
      const hour = stopOf(hours)
      if (hour) focusOption(hours, hour, true)
    },
  }
}
