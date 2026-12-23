import {
  addDays,
  addMonths,
  clampDay,
  daysInMonth,
  daysIntoWeek,
  formatDay,
  monthIsNumber,
  formatDays,
  isDay,
  today,
  weekday,
} from './dates'

/**
 * A month of days to choose from, for the date field and the Calendar (calendar-field.ts); not
 * exported from the package. The keyboard and roles follow the WAI-ARIA date grid (R-68): one day
 * can be reached with Tab, the arrows move from there.
 *
 * It only shows days and tells which was chosen. What that means, and what is selected, is up to
 * its owner: one day, or a range of days (R-173).
 */

export interface MonthLabels {
  previous: string
  next: string
  today: string
  clear: string
  /** Added to the name of a chosen day that is closed now (R-180). */
  gone?: string | undefined
  /** The buttons' names when weeks are shown instead of a month (R-182). */
  previousWeeks?: string | undefined
  nextWeeks?: string | undefined
}

/**
 * What a project tells of one day (R-179): closed (shown, reachable by the arrows, not chosen), and
 * short words above and under its number, which are part of its name.
 */
export interface MonthDay {
  closed?: boolean | undefined
  /** Under the number, such as "until 14:00" or "no delivery". */
  note?: string | undefined
  /** Above the number, such as "today". */
  over?: string | undefined
}

/** A range of selected days, with the words added to the names of its ends. */
export interface MonthRange {
  /** The first day, or '' for none. */
  start: string
  /** The last day, not before `start`. */
  end: string
  names: { start: string; end: string }
}

export interface MonthView {
  language: string
  /** 1 for Monday to 7 for Sunday. */
  weekStart: number
  labels: MonthLabels
  /** The selected day, or ''. Not used with `range`. */
  selected: string
  /** All the days from `start` to `end` are selected instead (R-173). */
  range?: MonthRange | undefined
  /** Whether there is a button that chooses today; by default there is. */
  today?: boolean | undefined
  min: string
  max: string
  /** A project's words and closed days, by day (`YYYY-MM-DD`). */
  days?: Record<string, MonthDay> | undefined
  /** Chosen days that are closed now: marked, with `labels.gone` in their names. */
  gone?: readonly string[] | undefined
  /** Whether there is a button that clears it. */
  clearable: boolean
  /**
   * Show this many weeks instead of a month (R-182), from the week of `min` or of today,
   * whichever is later; the buttons move by as many weeks.
   */
  weeks?: number | undefined
  /** The day the stretches of weeks count from, if not `min` (a range's limit moves `min`). */
  weeksFrom?: string | undefined
  /** The weekdays shown, 1 for Monday to 7 for Sunday; all by default (R-183). */
  weekdays?: readonly number[] | undefined
  /**
   * Show this many months at once, 1 to 3 (others are clamped), side by side where there is room (R-185); one range
   * and one keyboard across them, the buttons move them all by a month. Not with `weeks`.
   */
  months?: number | undefined
}

export interface Month {
  readonly element: HTMLElement
  /** Shows the month of the selected day, or of today, and makes that day the one to focus. */
  show(view: MonthView): void
  /** Shows a changed view where it is, and keeps the focus on its day (a press in a range). */
  update(view: MonthView): void
  /** Focuses the day that Tab reaches, or the first button when there is none. */
  focus(): void
  /** Stops waiting for the next day. */
  destroy(): void
}

/**
 * Narrow calendars (SUB-99). A container query cannot tell how wide one day is, as that depends on
 * the number of columns and months (R-183, R-185), so the script measures a day and marks the
 * calendar `data-narrow` when it is under 4rem: with words on its days, they then show a dot and the
 * words are listed under the grid. One observer for every calendar; a calendar taken off the page
 * is let go the next time the observer is called for it (its size then drops to nothing).
 */
const NARROW_DAY_REM = 4
let sizes: ResizeObserver | undefined
const measures = new WeakMap<Element, () => void>()
function watchSize(root: HTMLElement, measure: () => void) {
  if (typeof ResizeObserver === 'undefined') return
  measures.set(root, measure)
  sizes ??= new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (target.isConnected) measures.get(target)?.()
      else {
        sizes!.unobserve(target)
        measures.delete(target)
      }
    }
  })
  sizes.observe(root)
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
export function createMonth(choose: (day: string) => void): Month {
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
  /* On a narrow calendar the days are too small for words: they show a dot, and the words of the
     days shown are listed here in full (SUB-99). The CSS shows it only then. Hidden from screen
     readers, as each day's name already says its words. */
  const words = element('dl', 'sf-calendar__words', { 'aria-hidden': 'true' })
  root.append(header, grid, words, footer)

  /** One month's title and days; the first is the one above, more come with `months` (R-185). */
  interface Panel {
    header: HTMLElement
    title: HTMLElement
    grid: HTMLElement
    element?: HTMLElement
  }
  const panels: Panel[] = [{ header, title, grid }]
  const box = element('div', 'sf-calendar__months')
  let laidOut = 1
  /** One month as it was, or that many months, each its own title and grid. */
  const layout = (count: number) => {
    if (count === laidOut) return
    laidOut = count
    if (count === 1) {
      header.replaceChildren(previous, title, next)
      root.replaceChildren(header, grid, words, footer)
      delete root.dataset.months
      return
    }
    while (panels.length < count) {
      const own = `${id}-${panels.length}`
      panels.push({
        header: element('div', 'sf-calendar__header'),
        // Not read out as it changes: the first month's title is, so that a press on Next says
        // one month, not two at once. A day's name has its month anyway.
        title: element('div', 'sf-calendar__title', { id: own }),
        grid: element('div', 'sf-calendar__grid', {
          role: 'grid',
          'aria-labelledby': own,
        }),
      })
    }
    // Previous by the first month, Next by the last; a space keeps each title in the middle.
    const spacer = () => element('span', 'sf-calendar__spacer')
    const shownPanels = panels.slice(0, count)
    shownPanels.forEach((panel, i) => {
      panel.element ??= element('div', 'sf-calendar__month')
      panel.header.replaceChildren(
        i === 0 ? previous : spacer(),
        panel.title,
        i === count - 1 ? next : spacer(),
      )
      panel.element.replaceChildren(panel.header, panel.grid)
    })
    box.replaceChildren(...shownPanels.map((panel) => panel.element!))
    root.replaceChildren(box, words, footer)
    root.dataset.months = String(count)
  }

  let view: MonthView
  /** The day that Tab reaches; its month is shown. */
  let current = today()
  /** The first day of the first month shown (R-185). */
  let start = ''
  /** Today as it was drawn. */
  let drawnToday = ''
  /** All that the days were last drawn from, as text (R-212). */
  let drawn = ''

  const allowed = (day: string) => clampDay(day, view.min, view.max) === day
  const closed = (day: string) => view.days?.[day]?.closed === true
  /** Its weekday has a column (R-183). A day without one is not shown and not chosen. */
  const shown = (day: string) => {
    const only = view.weekdays?.filter((w) => w >= 1 && w <= 7)
    return !only?.length || only.includes(weekday(day))
  }
  /** Allowed, not closed and shown: a press chooses it. */
  const open = (day: string) => allowed(day) && !closed(day) && shown(day)
  /** How many weeks are shown instead of a month, or 0 for a month (R-182). */
  const weeks = () =>
    view.weeks && view.weeks >= 1 ? Math.min(Math.floor(view.weeks), 26) : 0
  const startOfWeek = (day: string) =>
    addDays(day, -daysIntoWeek(day, view.weekStart))
  const between = (from: string, to: string) =>
    Math.round(
      (Date.parse(`${to}T00:00Z`) - Date.parse(`${from}T00:00Z`)) / 864e5,
    )
  /** How many months are shown at once: 1 to 3, and 1 with weeks (R-185). */
  const months = () =>
    weeks() || !view.months || view.months < 1
      ? 1
      : Math.min(Math.floor(view.months), 3)
  const monthOf = (day: string) => `${day.slice(0, 8)}01`
  /** Each month shown, its first and last day, from `start`; or the stretch of weeks. */
  const spans = () => {
    if (weeks()) return [span()]
    return Array.from({ length: months() }, (_, i) => {
      const first = addMonths(start, i)
      return { first, last: `${first.slice(0, 8)}${daysInMonth(first)}` }
    })
  }
  /** The first and the last day shown around `current`: its month, or its stretch of weeks. */
  const span = () => {
    const count = weeks()
    if (!count) {
      const first = monthOf(current)
      return { first, last: `${current.slice(0, 8)}${daysInMonth(current)}` }
    }
    // Stretches of `count` weeks, counted from the week of the first day that can be chosen.
    const now = today()
    const from = view.weeksFrom ?? view.min
    const anchor = startOfWeek(isDay(from) && from > now ? from : now)
    const length = 7 * count
    const first = addDays(
      anchor,
      Math.floor(between(anchor, current) / length) * length,
    )
    return { first, last: addDays(first, length - 1) }
  }
  /** Not `disabled`: that would drop the focus of a button that has just been pressed. */
  const setUsable = (target: HTMLElement, usable: boolean) => {
    if (usable) target.removeAttribute('aria-disabled')
    else target.setAttribute('aria-disabled', 'true')
  }
  const isUsable = (target: HTMLElement) =>
    target.getAttribute('aria-disabled') !== 'true'

  /**
   * Words wider than the room inside the part they are drawn in: cut, where CSS cannot tell. To the
   * fraction of a pixel (SUB-102): `scrollWidth` and `clientWidth` are whole pixels, so a tag 0.4px
   * short of room passed as fitting and showed "dn…". A `Range` over the words keeps their whole
   * width while they are cut; 1/64px is the browsers' finest layout step.
   */
  const cut = (selector: string) =>
    [...root.querySelectorAll<HTMLElement>(selector)].some((part) => {
      // A part that is not drawn has no room to be cut in.
      if (part.getClientRects().length === 0) return false
      const words = document.createRange()
      words.selectNodeContents(part)
      const style = getComputedStyle(part)
      const room =
        part.getBoundingClientRect().width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        parseFloat(style.borderLeftWidth) -
        parseFloat(style.borderRightWidth)
      return words.getBoundingClientRect().width > room + 1 / 64
    })

  /**
   * Fits a day's words to its size, which CSS cannot measure: how wide a day is depends on the
   * columns and months shown. Narrow (SUB-99): a day under 4rem wide, or one whose words under the
   * number do not fit whole between words (SUB-101); each day then keeps its number and a dot, and
   * the words are listed under the days. Otherwise a tag that does not fit beside its number puts
   * every tag of the calendar above its number (`data-tags="above"`, SUB-101), so the numbers still
   * line up. Measured with the words shown each time, so that the result never depends on itself.
   */
  function measure() {
    // Only words need it; a calendar without them keeps one look at every width.
    if (!('words' in root.dataset)) {
      delete root.dataset.narrow
      delete root.dataset.tags
      return
    }
    const day = root.querySelector('.sf-calendar__day')
    if (!day) return
    const width = day.getBoundingClientRect().width
    // A hidden calendar measures nothing and keeps its marks until it is shown.
    if (width === 0) return
    // 4rem as the page has it, so a larger font or zoomed text needs a wider day.
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const narrow = () => {
      root.dataset.narrow = ''
      delete root.dataset.tags
    }
    if (width < NARROW_DAY_REM * (rem || 16)) return narrow()
    delete root.dataset.narrow
    delete root.dataset.tags
    // Beside the number, a tag takes only the room left and ends in "…" where it is short.
    if (cut('.sf-calendar__day > .sf-calendar__over'))
      root.dataset.tags = 'above'
    // Words under the number wrap between words only; a word wider than the day would be cut.
    if (cut('.sf-calendar__day > .sf-calendar__note')) narrow()
  }
  watchSize(root, measure)

  /** Tab reaches the current day only. Nor does a day take the focus by itself any more (`show`). */
  const markCurrent = () => {
    for (const cell of root.querySelectorAll<HTMLElement>(
      '.sf-calendar__day',
    )) {
      const tabIndex = cell.dataset.day === current ? 0 : -1
      if (cell.tabIndex !== tabIndex) cell.tabIndex = tabIndex
      cell.removeAttribute('autofocus')
    }
  }

  /**
   * Draws the days, but only when they would look different (R-212): a parent's render in React, a
   * second `sync` or an arrow key to a day in view keep the elements, and with them the focus.
   */
  const render = () => {
    const { language, weekStart, selected, labels, range } = view
    const now = today()
    drawnToday = now
    const inWeeks = weeks() > 0
    // Never months after the last one there can be, December 9999: they would show it again (R-202).
    const latest = addMonths('9999-12-01', 1 - months())
    if (!inWeeks && start > latest) start = latest
    const shownSpans = spans()
    // Everything below is made from these, but for the day that Tab reaches.
    const wanted = JSON.stringify([view, now, shownSpans])
    if (wanted === drawn) return markCurrent()
    drawn = wanted
    layout(months())
    const first = shownSpans[0]!.first
    const last = shownSpans[shownSpans.length - 1]!.last

    previous.setAttribute(
      'aria-label',
      (inWeeks && labels.previousWeeks) || labels.previous,
    )
    next.setAttribute(
      'aria-label',
      (inWeeks && labels.nextWeeks) || labels.next,
    )
    setUsable(
      previous,
      first > '0001-01-01' && !(isDay(view.min) && view.min >= first),
    )
    setUsable(
      next,
      last < '9999-12-31' && !(isDay(view.max) && view.max <= last),
    )
    toToday.textContent = labels.today
    toToday.hidden = view.today === false
    setUsable(toToday, open(now))
    clear.textContent = labels.clear
    clear.hidden = !view.clearable

    const row = () => element('div', 'sf-calendar__row', { role: 'row' })
    // Any week will do for the names of its days; the same for every month shown.
    const monday = addDays('2026-11-30', weekStart - 1)
    const columns = [0, 1, 2, 3, 4, 5, 6]
      .map((i) => addDays(monday, i))
      .filter(shown)
    // The CSS draws as many columns, and as many rows, as are shown (R-182, R-183), and as many
    // months (R-185).
    root.style.setProperty('--_sf-calendar-columns', String(columns.length))
    root.style.setProperty('--_sf-calendar-rows', String(inWeeks ? weeks() : 6))
    root.style.setProperty('--_sf-calendar-months', String(shownSpans.length))
    // With words on any of its days, every day takes one shape: the number at the top, its words
    // under it (SUB-99). Any day, not only those shown, so the calendar keeps its size as it
    // moves. Without words, days stay as they were.
    const worded = Object.values(view.days ?? {}).some((own) =>
      Boolean(own?.over?.trim() || own?.note?.trim()),
    )
    if (worded) root.dataset.words = ''
    else delete root.dataset.words
    const listed: HTMLElement[] = []
    shownSpans.forEach(({ first, last }, index) => {
      const { title, grid } = panels[index]!
      const name = !inWeeks
        ? formatDay(first, language, { month: 'long', year: 'numeric' })
        : // Where the language writes a short month as a number ("14.12.2026 – 25.12.2026" in
          // Czech), the months shown by name, "prosinec 2026"; the days are in the grid (SUB-101).
          monthIsNumber(language)
          ? formatDays(first, last, language, {
              month: 'long',
              year: 'numeric',
            })
          : // The first and last days that have a column.
            formatDays(
              nearestShown(first, 1),
              nearestShown(last, -1),
              language,
              {
                day: 'numeric',
                // Short, so that the span keeps to one line over the days (SUB-99).
                month: 'short',
                year: 'numeric',
              },
            )
      // Only when it changes: setting the same words again could read them out again.
      if (title.textContent !== name) title.textContent = name
      if (range) grid.setAttribute('aria-multiselectable', 'true')
      else grid.removeAttribute('aria-multiselectable')
      const head = row()
      for (const day of columns) {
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
      // Whole weeks, from the start of the first one shown to the end of the last; a month's days
      // of other months are empty cells, days without a column are left out. By counting cells:
      // there is no day after 31 December 9999, so `addDays` gives that day again (R-202).
      const before = daysIntoWeek(first, weekStart)
      const after = 6 - daysIntoWeek(last, weekStart)
      const cells = before + between(first, last) + 1 + after
      for (let i = 0; i < cells; i++) {
        if (i > 0 && i % 7 === 0) {
          rows.push(week)
          week = row()
        }
        if (!shown(addDays(monday, i % 7))) continue
        if (i < before || i >= cells - after) {
          week.append(empty())
          continue
        }
        const day = addDays(first, i - before)
        const cell = button('sf-calendar__day')
        cell.setAttribute('role', 'gridcell')
        cell.dataset.day = day
        const number = formatDay(day, language, { day: 'numeric' }).replace(
          // Some languages add a word or a full stop to the number.
          /[^\p{Nd}]/gu,
          '',
        )
        const own = view.days?.[day]
        const over = own?.over?.trim() ?? ''
        const note = own?.note?.trim() ?? ''
        if (over || note || worded) {
          // The project's words around the number (R-179); the name below says them too.
          const part = (className: string, text: string) => {
            const span = element('span', className)
            span.textContent = text
            return span
          }
          // The number first: what a day shows, in this order, starts its name (SUB-103).
          // Spaces between the parts: text read off the day, as axe and speech control do,
          // keeps its words apart ("14 first", not "14first"). A flex or grid day draws none.
          const parts = [
            part('sf-calendar__number', number),
            ...(over ? [part('sf-calendar__over', over)] : []),
            ...(note ? [part('sf-calendar__note', note)] : []),
          ]
          cell.append(...parts.flatMap((p, i) => (i ? [' ', p] : [p])))
        } else cell.textContent = number
        const gone = view.gone?.includes(day) === true
        // A day with words is named by what it shows first, in that order, then its date: speech
        // control finds it by the words on it (WCAG 2.5.3 Label in Name, SUB-103). A day without
        // words shows its number, which its date already holds.
        const name = [
          ...(over || note
            ? [number, ...(over ? [over] : []), ...(note ? [note] : [])]
            : []),
          formatDay(day, language, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
        ].join(', ')
        const state = gone && labels.gone ? [labels.gone] : []
        if (range) {
          // Its ends are told by name, and drawn apart from the days between (R-173).
          const ends = (['start', 'end'] as const).filter(
            (end) => day === range[end],
          )
          const inside =
            isDay(range.start) && day >= range.start && day <= range.end
          cell.setAttribute(
            'aria-label',
            [name, ...ends.map((end) => range.names[end]), ...state].join(', '),
          )
          cell.setAttribute('aria-selected', String(inside))
          if (inside) cell.dataset.range = ends.join(' ') || 'between'
        } else {
          cell.setAttribute('aria-label', [name, ...state].join(', '))
          cell.setAttribute('aria-selected', String(day === selected))
        }
        if (day === now) cell.setAttribute('aria-current', 'date')
        cell.disabled = !allowed(day)
        // Closed, it stays reachable by the arrows, so its name and words are heard (R-179).
        if (closed(day) && allowed(day)) {
          cell.setAttribute('aria-disabled', 'true')
          cell.dataset.closed = ''
        }
        if (gone) cell.dataset.gone = ''
        if (over || note) {
          cell.dataset.words = ''
          // For the list under the days on a narrow calendar.
          const when = element('dt', 'sf-calendar__word-day')
          when.textContent = formatDay(day, language, {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          })
          if (closed(day)) when.dataset.closed = ''
          const what = element('dd', 'sf-calendar__word-text')
          if (over) {
            const tag = element('span', 'sf-calendar__over')
            tag.textContent = over
            what.append(tag, ' ')
          }
          what.append(note)
          listed.push(when, what)
        }
        cell.tabIndex = day === current ? 0 : -1
        week.append(cell)
      }
      rows.push(week)
      grid.replaceChildren(...rows)
    })
    words.replaceChildren(...listed)
    measure()
  }

  // `:not(:disabled)`, not `:enabled`, which happy-dom does not know in a project's own tests.
  const focusDay = () =>
    root.querySelector<HTMLElement>(
      '.sf-calendar__day[tabindex="0"]:not(:disabled)',
    )

  /** The nearest shown day in that direction, this one if it is shown (R-183). */
  const nearestShown = (day: string, direction: 1 | -1) => {
    for (let i = 0; i < 7; i++) {
      const found = addDays(day, i * direction)
      if (shown(found)) return found
    }
    return day
  }
  /** Goes to a day, or the nearest allowed and shown one. */
  const move = (day: string, direction: 1 | -1 = 1) => {
    let to = clampDay(nearestShown(day, direction), view.min, view.max)
    if (!shown(to))
      to = clampDay(nearestShown(to, -direction as 1 | -1), view.min, view.max)
    current = to
    // The months shown follow the day only when it leaves them (R-185).
    if (!weeks()) {
      const count = months()
      const month = monthOf(current)
      if (!isDay(start) || month < start) start = month
      else if (month > addMonths(start, count - 1))
        start = addMonths(month, 1 - count)
    }
    render()
  }
  /** The days chosen: one, or a range's ends; none when nothing is. */
  const chosen = (of: MonthView) =>
    (of.range ? [of.range.start, of.range.end] : [of.selected]).filter(isDay)
  /** A month, or as many weeks as are shown (R-182). */
  const page = (day: string, by: number) =>
    weeks() ? addDays(day, 7 * weeks() * by) : addMonths(day, by)

  /** All the months shown move by as many months as the day (R-185). */
  const turn = (by: number) => {
    if (!weeks() && isDay(start)) start = addMonths(start, by)
  }
  const step = (target: HTMLElement, by: 1 | -1) =>
    target.addEventListener('click', () => {
      if (!isUsable(target)) return
      turn(by)
      move(page(current, by), by)
    })
  step(previous, -1)
  step(next, 1)
  toToday.addEventListener('click', () => {
    newDay()
    if (!isUsable(toToday)) return
    // On the page, the month stays: today's is shown with it (R-173).
    current = today()
    choose(current)
  })
  clear.addEventListener('click', () => choose(''))
  // On the root: with `months`, the days are in more than one grid (R-185).
  root.addEventListener('click', (event) => {
    const day =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('.sf-calendar__day')?.dataset.day
        : undefined
    if (!day || !open(day)) return
    // The day that stays reachable when the month is drawn again.
    current = day
    choose(day)
  })

  // A day focused by a script's `focus()`, not by the keys, is where Tab and the arrows go on
  // from (SUB-104).
  root.addEventListener('focusin', (event) => {
    const focused =
      event.target instanceof HTMLElement &&
      event.target.matches('.sf-calendar__day[data-day]')
        ? event.target
        : undefined
    if (!focused || focused.dataset.day === current) return
    current = focused.dataset.day!
    markCurrent()
  })

  root.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    // Only on a day: the buttons keep their own keys.
    if (
      !(event.target instanceof Element) ||
      !event.target.closest('.sf-calendar__grid')
    )
      return
    const rtl = getComputedStyle(root).direction === 'rtl'
    const into = daysIntoWeek(current, view.weekStart)
    // With Shift a year, in a month; in weeks, one stretch all the same (R-182).
    const by = event.shiftKey && !weeks() ? 12 : 1
    // Left and right skip the days without a column; up and down keep the weekday (R-183).
    const back = rtl ? 1 : -1
    const to: Record<string, () => [string, 1 | -1]> = {
      ArrowLeft: () => [addDays(current, back), back],
      ArrowRight: () => [addDays(current, -back), -back as 1 | -1],
      ArrowUp: () => [addDays(current, -7), -1],
      ArrowDown: () => [addDays(current, 7), 1],
      Home: () => [addDays(current, -into), 1],
      End: () => [addDays(current, 6 - into), -1],
      PageUp: () => [page(current, -by), -1],
      PageDown: () => [page(current, by), 1],
    }
    const target = to[event.key]
    if (!target) return
    event.preventDefault()
    // Page Up and Page Down move all the months shown, as the buttons do (R-185).
    if (event.key === 'PageUp') turn(-by)
    if (event.key === 'PageDown') turn(by)
    move(...target())
    focusDay()?.focus()
  })

  // A page that stays open goes into another day (R-209): its mark, and whether Today may be chosen,
  // change without anything else. A timer does not run while a computer sleeps, so also on return.
  const abort = new AbortController()
  let midnight: ReturnType<typeof setTimeout> | undefined
  const wait = () => {
    clearTimeout(midnight)
    const now = new Date()
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    midnight = setTimeout(
      () => {
        newDay()
        wait()
      },
      // Not many times over, should the clock stand still.
      Math.max(next.getTime() - now.getTime(), 1000),
    )
  }
  const newDay = () => {
    if (drawnToday && drawnToday !== today()) month.update(view)
  }
  const back = () => {
    if (document.visibilityState !== 'visible' || !drawnToday) return
    newDay()
    wait()
  }
  document.addEventListener('visibilitychange', back, { signal: abort.signal })
  window.addEventListener('pageshow', back, { signal: abort.signal })

  const month: Month = {
    element: root,
    show(next) {
      view = next
      wait()
      const first = view.range ? view.range.start : view.selected
      // Shown afresh: the months start at the chosen day's, or today's (R-185).
      start = ''
      move(isDay(first) ? first : today())
      // The browser focuses it as it opens what the calendar is in, before any other key. Only
      // now: a day drawn later must not take the focus from a button.
      focusDay()?.setAttribute('autofocus', '')
    },
    update(next) {
      const active = document.activeElement
      const inside = !!active && root.contains(active)
      const before = chosen(view)
      view = next
      const after = chosen(view)
      // A value that came from elsewhere, such as a parent's state set after the first draw:
      // Tab reaches the chosen day, as when the calendar was shown with it (SUB-104). A day the
      // user just pressed is chosen already and keeps it.
      const arrived =
        after.length > 0 &&
        after.join() !== before.join() &&
        !after.includes(current)
      move(arrived ? after[0]! : current)
      // A day drawn again, or a button now hidden (Clear, once there is nothing to clear), would
      // leave the focus on nothing: it goes to the day that Tab reaches.
      if (inside && (!active!.isConnected || (active as HTMLElement).hidden))
        focusDay()?.focus()
    },
    focus() {
      ;(focusDay() ?? previous).focus()
    },
    destroy() {
      abort.abort()
      clearTimeout(midnight)
    },
  }
  return month
}
