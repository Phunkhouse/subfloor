import {
  addDays,
  addMonths,
  clampDay,
  daysInMonth,
  daysIntoWeek,
  formatDay,
  isDay,
  today,
} from './dates'

/**
 * A month of days to choose from, for the date field; not exported from the package. The keyboard
 * and roles follow the WAI-ARIA date grid (R-68): one day can be reached with Tab, the arrows move
 * from there.
 *
 * It only shows days and tells which was chosen. What that means, and what is selected, is up to
 * its owner, so a range of days could use it too.
 */

export interface CalendarLabels {
  previous: string
  next: string
  today: string
  clear: string
}

export interface CalendarView {
  language: string
  /** 1 for Monday to 7 for Sunday. */
  weekStart: number
  labels: CalendarLabels
  /** The selected day, or ''. */
  selected: string
  min: string
  max: string
  /** Whether there is a button that clears it. */
  clearable: boolean
}

export interface Calendar {
  readonly element: HTMLElement
  /** Shows the month of the selected day, or of today, and makes that day the one to focus. */
  show(view: CalendarView): void
  /** Focuses the day that Tab reaches, or the first button when there is none. */
  focus(): void
}

const element = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  attributes: Record<string, string> = {},
): HTMLElementTagNameMap[K] => {
  const created = document.createElement(tag)
  created.className = className
  for (const [name, value] of Object.entries(attributes))
    created.setAttribute(name, value)
  return created
}

const arrow = (path: string) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2"></path></svg>`

let count = 0

/** `choose` gets the day, or '' for none. */
export function createCalendar(choose: (day: string) => void): Calendar {
  const id = `sf-calendar-${++count}`
  const root = element('div', 'sf-calendar')
  const header = element('div', 'sf-calendar__header')
  const button = (className: string) =>
    element('button', className, { type: 'button' })
  const previous = button('sf-calendar__move')
  previous.innerHTML = arrow('M15 5l-7 7 7 7')
  const next = button('sf-calendar__move')
  next.innerHTML = arrow('M9 5l7 7-7 7')
  // Read out when a button changes the month. An arrow key moves to a day, whose name has it.
  const title = element('div', 'sf-calendar__title', {
    id,
    'aria-live': 'polite',
  })
  header.append(previous, title, next)
  const grid = element('div', 'sf-calendar__grid', {
    role: 'grid',
    'aria-labelledby': id,
  })
  const footer = element('div', 'sf-calendar__footer')
  const toToday = button('sf-calendar__action')
  const clear = button('sf-calendar__action')
  footer.append(toToday, clear)
  root.append(header, grid, footer)

  let view: CalendarView
  /** The day that Tab reaches; its month is shown. */
  let current = today()

  const allowed = (day: string) => clampDay(day, view.min, view.max) === day
  /** Not `disabled`: that would drop the focus of a button that has just been pressed. */
  const setUsable = (target: HTMLElement, usable: boolean) => {
    if (usable) target.removeAttribute('aria-disabled')
    else target.setAttribute('aria-disabled', 'true')
  }
  const isUsable = (target: HTMLElement) =>
    target.getAttribute('aria-disabled') !== 'true'

  const render = () => {
    const { language, weekStart, selected, labels } = view
    const now = today()
    const first = `${current.slice(0, 8)}01`
    const last = `${current.slice(0, 8)}${daysInMonth(current)}`
    const name = formatDay(first, language, { month: 'long', year: 'numeric' })
    // Only when it changes: setting the same words again could read them out again.
    if (title.textContent !== name) title.textContent = name

    previous.setAttribute('aria-label', labels.previous)
    next.setAttribute('aria-label', labels.next)
    setUsable(
      previous,
      first > '0001-01-01' && !(isDay(view.min) && view.min >= first),
    )
    setUsable(
      next,
      last < '9999-12-31' && !(isDay(view.max) && view.max <= last),
    )
    toToday.textContent = labels.today
    setUsable(toToday, allowed(now))
    clear.textContent = labels.clear
    clear.hidden = !view.clearable

    const row = () => element('div', 'sf-calendar__row', { role: 'row' })
    const head = row()
    // Any week will do for the names of its days.
    const monday = addDays('2026-11-30', weekStart - 1)
    for (let i = 0; i < 7; i++) {
      const day = addDays(monday, i)
      const cell = element('span', 'sf-calendar__weekday', {
        role: 'columnheader',
        'aria-label': formatDay(day, language, { weekday: 'long' }),
      })
      cell.textContent = formatDay(day, language, { weekday: 'short' })
      head.append(cell)
    }

    const rows = [head]
    const empty = () =>
      element('span', 'sf-calendar__empty', { role: 'gridcell' })
    let week = row()
    for (let i = daysIntoWeek(first, weekStart); i > 0; i--)
      week.append(empty())
    for (let i = 0; i < daysInMonth(current); i++) {
      const day = addDays(first, i)
      if (week.childElementCount === 7) {
        rows.push(week)
        week = row()
      }
      const cell = button('sf-calendar__day')
      cell.setAttribute('role', 'gridcell')
      cell.dataset.day = day
      cell.textContent = formatDay(day, language, { day: 'numeric' }).replace(
        // Some languages add a word or a full stop to the number.
        /[^\p{Nd}]/gu,
        '',
      )
      cell.setAttribute(
        'aria-label',
        formatDay(day, language, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      )
      cell.setAttribute('aria-selected', String(day === selected))
      if (day === now) cell.setAttribute('aria-current', 'date')
      cell.disabled = !allowed(day)
      cell.tabIndex = day === current ? 0 : -1
      week.append(cell)
    }
    while (week.childElementCount < 7) week.append(empty())
    rows.push(week)
    grid.replaceChildren(...rows)
  }

  const focusDay = () =>
    grid.querySelector<HTMLElement>('[tabindex="0"]:enabled')

  /** Goes to a day, or the nearest allowed one. */
  const move = (day: string) => {
    current = clampDay(day, view.min, view.max)
    render()
  }

  const step = (target: HTMLElement, months: number) =>
    target.addEventListener('click', () => {
      if (isUsable(target)) move(addMonths(current, months))
    })
  step(previous, -1)
  step(next, 1)
  toToday.addEventListener('click', () => {
    if (isUsable(toToday)) choose(today())
  })
  clear.addEventListener('click', () => choose(''))
  grid.addEventListener('click', (event) => {
    const day =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-day]')?.dataset.day
        : undefined
    if (day && allowed(day)) choose(day)
  })

  grid.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    const rtl = getComputedStyle(grid).direction === 'rtl'
    const into = daysIntoWeek(current, view.weekStart)
    const months = event.shiftKey ? 12 : 1
    const to = {
      ArrowLeft: () => addDays(current, rtl ? 1 : -1),
      ArrowRight: () => addDays(current, rtl ? -1 : 1),
      ArrowUp: () => addDays(current, -7),
      ArrowDown: () => addDays(current, 7),
      Home: () => addDays(current, -into),
      End: () => addDays(current, 6 - into),
      PageUp: () => addMonths(current, -months),
      PageDown: () => addMonths(current, months),
    }[event.key]
    if (!to) return
    event.preventDefault()
    move(to())
    focusDay()?.focus()
  })

  return {
    element: root,
    show(next) {
      view = next
      move(isDay(view.selected) ? view.selected : today())
      // The browser focuses it as it opens what the calendar is in, before any other key. Only
      // now: a day drawn later must not take the focus from a button.
      focusDay()?.setAttribute('autofocus', '')
    },
    focus() {
      ;(focusDay() ?? previous).focus()
    },
  }
}
