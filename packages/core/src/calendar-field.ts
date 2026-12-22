import { createMonth, type MonthDay, type MonthLabels } from './calendar'
import { addDays, formatDays, isDay, weekStartOf, weekday } from './dates'

/**
 * A calendar on the page (`[data-sf-calendar]`), for one day or a range of days (R-173 to R-176,
 * decision 0023). Around one native `<input type="date">`, or two for a range (the first day and
 * the last), in `.sf-calendar-field__fields`.
 *
 * The native fields keep the values and are what a form sends and resets, so without the script
 * they are simply there. This hides them and shows a month of days instead: the date grid of the
 * date field (calendar.ts), which no browser offers for a range.
 *
 * A range: the first press chooses one day, which the next press makes the first or the last; a
 * press on a complete range starts again. While only one day is chosen, `data-max-span` (in days)
 * leaves only the days that keep the range that long.
 *
 * `data-days` (JSON, by day) tells of single days (R-179): closed ones stay in the grid, reachable
 * by the arrows and read out, but a press does not choose them; words above and under a day's
 * number are part of its name. A chosen day that is closed now is "gone" (R-180): marked, and the
 * native field is invalid with `labels.gone`, so the form does not send it. Without the script a
 * native date field cannot refuse one day: the server checks it.
 *
 * `data-weeks` shows that many weeks instead of a month, from the week of `min` or of today
 * (R-182); `data-weekdays` (such as `1,2,3,4,5,6`, 1 for Monday) shows only those weekdays, and a
 * day of another one cannot be chosen (R-183). `data-months` (2 or 3) shows that many months at
 * once, side by side where there is room, with one range across them (R-185); not with weeks.
 * `data-today="off"` leaves out the Today button, when today is never a day to choose (SUB-101).
 */

export interface CalendarLabels extends MonthLabels {
  /** The native field's label for one day, shown without the script. */
  day: string
  /** The first day of a range: its native field's label, and added to its name in the grid. */
  firstDay: string
  /** The last day of a range, likewise. */
  lastDay: string
  /** Added to a chosen day that is closed now, and the browser's message for it (R-180). */
  gone: string
  /** The buttons' names when weeks are shown instead of a month (R-182). */
  previousWeeks: string
  nextWeeks: string
}

/** What a project tells of one day: closed, and words above and under its number (R-179). */
export type CalendarDay = MonthDay

export const CALENDAR_LABELS: CalendarLabels = {
  previous: 'Previous month',
  next: 'Next month',
  today: 'Today',
  clear: 'Clear',
  day: 'Day',
  firstDay: 'First day',
  lastDay: 'Last day',
  gone: 'No longer available',
  previousWeeks: 'Earlier weeks',
  nextWeeks: 'Later weeks',
}

/** A range of days as text, such as `{ start: '2026-12-12', end: '2026-12-18' }`; '' for none. */
export interface DayRange {
  start: string
  end: string
}

export interface CalendarController {
  readonly element: HTMLElement
  /**
   * Shows the native fields' values, limits and state again. Call it after a script set a `value`
   * or the page's language changed. It follows attributes, the form's reset, and `input` and
   * `change` events of the native fields themselves.
   */
  sync(): void
  /** Removes what the script added; the native fields are shown again. */
  destroy(): void
}

const controllers = new WeakMap<HTMLElement, CalendarController>()
const live = new Set<CalendarController>()

/** Adds the behaviour to a calendar, or returns the controller it already has. */
export function createCalendar(
  root: HTMLElement,
): CalendarController | undefined {
  const existing = controllers.get(root)
  if (existing) return existing
  const natives = [
    ...root.querySelectorAll<HTMLInputElement>('input[type="date"]'),
  ]
  if (!natives[0]) return undefined
  const { sync, remove } = enhance(root, natives)
  const controller: CalendarController = {
    element: root,
    sync,
    destroy() {
      remove()
      controllers.delete(root)
      live.delete(controller)
    },
  }
  controllers.set(root, controller)
  live.add(controller)
  return controller
}

/** Adds the behaviour to every `[data-sf-calendar]` under `root`. Safe to call again. */
export function initCalendars(
  root: ParentNode = document,
): CalendarController[] {
  return [...root.querySelectorAll<HTMLElement>('[data-sf-calendar]')].flatMap(
    (element) => createCalendar(element) ?? [],
  )
}

/** Removes the behaviour from every calendar (before a client-side page swap, for example). */
export function destroyCalendars(): void {
  for (const controller of [...live]) controller.destroy()
}

const earlier = (a: string, b: string) => (!isDay(a) ? b : a < b ? a : b)
const later = (a: string, b: string) => (!isDay(a) ? b : a > b ? a : b)

function enhance(
  root: HTMLElement,
  natives: HTMLInputElement[],
): { sync: () => void; remove: () => void } {
  const abort = new AbortController()
  const on = { signal: abort.signal }
  const first = natives[0]!
  const last = root.dataset.mode === 'range' ? natives[1] : undefined

  const make = (tag: 'div' | 'p', className: string) => {
    const created = document.createElement(tag)
    created.className = className
    return created
  }
  const ui = make('div', 'sf-calendar-field__ui')
  const month = createMonth((day) => choose(day))
  // What was chosen, read out after a press (R-174).
  const status = make('p', 'sf-calendar-field__status')
  status.setAttribute('aria-live', 'polite')
  const error = make('p', 'sf-field__error sf-calendar-field__error')
  error.setAttribute('role', 'alert')
  error.hidden = true
  ui.append(month.element, status, error)
  root.append(ui)
  root.dataset.enhanced = ''

  const language = () =>
    root.closest<HTMLElement>('[lang]')?.lang || navigator.language
  const labels = (): CalendarLabels => {
    try {
      return {
        ...CALENDAR_LABELS,
        ...(JSON.parse(root.dataset.labels ?? '{}') as Partial<CalendarLabels>),
      }
    } catch {
      return CALENDAR_LABELS
    }
  }
  const days = (): Record<string, MonthDay> => {
    try {
      const parsed: unknown = JSON.parse(root.dataset.days ?? '{}')
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, MonthDay>)
        : {}
    } catch {
      return {}
    }
  }
  /** The chosen days, first before last, or '' for none. */
  const chosen = (): DayRange => {
    const start = isDay(first.value) ? first.value : ''
    const end = last && isDay(last.value) ? last.value : start
    const from = start || end
    return from <= end ? { start: from, end } : { start: end, end: from }
  }
  /** The weekdays shown, 1 for Monday; none for all of them (R-183). */
  const shownWeekdays = () =>
    (root.dataset.weekdays ?? '')
      .split(/[\s,]+/)
      .map(Number)
      .filter((day) => Number.isInteger(day) && day >= 1 && day <= 7)
  /** A day that cannot be kept: closed now (R-180), or of a weekday that is not shown (R-183). */
  const isGone = (day: string, closedDays = days()) => {
    if (!isDay(day)) return false
    if (closedDays[day]?.closed === true) return true
    const only = shownWeekdays()
    return only.length > 0 && !only.includes(weekday(day))
  }
  /** One day of a range is chosen, and the next press makes it longer. */
  const anchor = () => {
    const { start, end } = chosen()
    return last && start && start === end ? start : ''
  }

  const view = () => {
    const words = labels()
    const lang = language()
    const own = Number(root.dataset.weekStart)
    const { start, end } = chosen()
    let min = first.min || last?.min || ''
    let max = first.max || last?.max || ''
    const ownDays = days()
    const weeksFrom = min
    const weeks = Number(root.dataset.weeks)
    const weekdays = shownWeekdays()
    // The field around the days is as wide as its columns (R-183).
    root.style.setProperty(
      '--_sf-calendar-columns',
      String(weekdays.length ? new Set(weekdays).size : 7),
    )
    // And as wide as its months, which wrap under each other without the room (R-185).
    const months =
      weeks >= 1
        ? 1
        : Math.min(Math.max(Math.floor(Number(root.dataset.months)) || 1, 1), 3)
    root.style.setProperty('--_sf-calendar-months', String(months))
    const span = Number(root.dataset.maxSpan)
    const from = anchor()
    if (from && span >= 1) {
      min = later(min, addDays(from, 1 - span))
      max = earlier(max, addDays(from, span - 1))
    }
    return {
      language: lang,
      weekStart: own >= 1 && own <= 7 ? own : weekStartOf(lang),
      labels: words,
      selected: start,
      range: last
        ? {
            start,
            end,
            names: { start: words.firstDay, end: words.lastDay },
          }
        : undefined,
      min,
      max,
      days: ownDays,
      gone: [...new Set([start, end])].filter((day) => isGone(day, ownDays)),
      // `data-clear="off"`: the page offers its own way to clear (R-184).
      clearable:
        root.dataset.clear !== 'off' && !first.required && start !== '',
      // `data-today="off"`: today is never a day to choose here, such as a delivery day (SUB-101).
      today: !last && root.dataset.today !== 'off',
      weeks: weeks >= 1 ? weeks : undefined,
      months,
      weeksFrom,
      weekdays,
    }
  }

  const sync = () => {
    month.element.dir = getComputedStyle(root).direction
    month.update(view())
    const { start, end } = chosen()
    const said = start
      ? formatDays(start, end, language(), {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : ''
    // `data-status="off"`: the page says what is chosen itself, in its own live region (R-184).
    // Then the line stays out of sight and silent; the error under the days still shows.
    const own = root.dataset.status === 'off'
    status.hidden = own
    const words = own ? '' : said
    // Only when it changes: setting the same words again could read them out again.
    if (status.textContent !== words) status.textContent = words
    // Not `disabled` on each button: `inert` also keeps the focus out.
    const disabled = natives.some((native) => native.disabled)
    ui.inert = disabled
    if (disabled) root.dataset.disabled = ''
    else delete root.dataset.disabled
    // A chosen day that is closed now is not sent (R-180), nor one of a weekday that is not
    // shown, which has no cell to mark (R-183); the words under the days still name it. Only our
    // own message is taken back.
    // While a day is gone, this message replaces one the project set on the field itself; a
    // project's own check goes on another field or in its own error. Only a range's ends can be
    // gone: closed days between them are allowed, so the server checks a whole range if it must.
    const closedDays = days()
    for (const native of natives) {
      if (isGone(native.value, closedDays)) {
        native.setCustomValidity(labels().gone)
        goneSet.add(native)
      } else if (goneSet.delete(native)) native.setCustomValidity('')
    }
    if (natives.every((native) => native.validity.valid)) error.hidden = true
  }

  /** The native fields whose custom validity is ours, for a gone day. */
  const goneSet = new Set<HTMLInputElement>()
  /** While the native fields' events are our own. */
  let setting = false
  /** Changes the values, as if the user had changed the native fields, then tells of each. */
  const set = (values: string[]) => {
    const changed = natives.filter(
      (native, i) => i < values.length && native.value !== values[i],
    )
    // All first, so that each event finds the others' values too.
    natives.forEach((native, i) => {
      if (i < values.length && native.value !== values[i])
        // The browser's own setter, so React sees a change (see clear-button.ts).
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        )?.set?.call(native, values[i])
    })
    setting = true
    for (const native of changed) {
      native.dispatchEvent(new Event('input', { bubbles: true }))
      native.dispatchEvent(new Event('change', { bubbles: true }))
    }
    setting = false
    sync()
  }

  const choose = (day: string) => {
    if (!last || !day) return set(last ? [day, day] : [day])
    const from = anchor()
    // A first press, or a press on a complete range, chooses one day; the next one completes it.
    if (!from) return set([day, day])
    set(day < from ? [day, from] : [from, day])
  }

  for (const native of natives) {
    // Something else filled it in, such as a script or the user before the script ran.
    for (const type of ['input', 'change'])
      native.addEventListener(
        type,
        () => {
          if (setting) return
          // A handler further out may give the old value back, as React does for its parent.
          setTimeout(() => {
            if (!abort.signal.aborted) sync()
          })
        },
        on,
      )
    // The browser cannot point at a hidden field: the message is shown here, and the days focused.
    native.addEventListener(
      'invalid',
      (event) => {
        event.preventDefault()
        error.textContent = native.validationMessage
        error.hidden = false
        month.focus()
      },
      on,
    )
  }
  document.addEventListener(
    'reset',
    (event) => {
      if (event.target !== first.form) return
      // The form's values are back only after the event.
      setTimeout(() => {
        if (event.defaultPrevented || abort.signal.aborted) return
        error.hidden = true
        sync()
      })
    },
    on,
  )
  const observer = new MutationObserver(sync)
  for (const native of natives) observer.observe(native, { attributes: true })
  observer.observe(root, {
    attributes: true,
    attributeFilter: [
      'data-labels',
      'data-week-start',
      'data-max-span',
      'data-days',
      'data-weeks',
      'data-months',
      'data-weekdays',
      'data-status',
      'data-clear',
      'data-today',
    ],
  })

  month.element.dir = getComputedStyle(root).direction
  month.show(view())
  sync()

  return {
    sync,
    remove() {
      abort.abort()
      observer.disconnect()
      month.destroy()
      for (const native of goneSet) native.setCustomValidity('')
      ui.remove()
      delete root.dataset.enhanced
      delete root.dataset.disabled
    },
  }
}
