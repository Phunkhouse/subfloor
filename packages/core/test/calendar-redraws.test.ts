// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createCalendar, type CalendarController } from '../src/calendar-field'

// R-212: the days are drawn again only when they look different.

let calendar: CalendarController | undefined
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 18, 12) })
})
afterEach(() => {
  calendar?.destroy()
  vi.useRealTimers()
})

function show(attributes = '') {
  document.body.innerHTML = `<form lang="en"><div data-sf-calendar ${attributes}><input type="date" value="2026-12-10"></div></form>`
  const root = document.querySelector<HTMLElement>('[data-sf-calendar]')!
  calendar = createCalendar(root)!
  const cells = () => [
    ...root.querySelectorAll<HTMLButtonElement>('.sf-calendar__day'),
  ]
  const stops = () =>
    cells()
      .filter((cell) => cell.tabIndex === 0)
      .map((cell) => cell.dataset.day)
  return {
    root,
    native: root.querySelector('input')!,
    cells,
    stops,
    press: (key: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      )
      // One day only is reached with Tab, and it has the focus.
      const focused = (document.activeElement as HTMLElement).dataset.day
      expect(stops()).toEqual([focused])
      return focused
    },
    focus: (day: string) =>
      cells()
        .find((cell) => cell.dataset.day === day)!
        .focus(),
    /** Whether the days are other elements than before `change`. */
    drawnAgain: (change: () => void) => {
      const before = cells()
      change()
      const after = cells()
      return after.length !== before.length || after[0] !== before[0]
    },
  }
}

it('keeps the days when nothing visible changed', () => {
  const { drawnAgain, stops } = show(
    `data-months="2" data-days='{"2026-12-15":{"note":"Free"}}'`,
  )
  expect(drawnAgain(() => calendar!.sync())).toBe(false)
  expect(stops()).toEqual(['2026-12-10'])
})

it('draws a new calendar once', () => {
  const draw = vi.spyOn(Element.prototype, 'replaceChildren')
  show()
  const grids = draw.mock.contexts.filter((element) =>
    (element as Element).classList.contains('sf-calendar__grid'),
  )
  draw.mockRestore()
  expect(grids).toHaveLength(1)
})

describe('the keys', () => {
  it('move between the days shown without drawing them', () => {
    const { focus, press, drawnAgain, native, cells } = show()
    focus('2026-12-10')
    expect(
      drawnAgain(() => {
        expect(press('ArrowRight')).toBe('2026-12-11')
        expect(press('ArrowDown')).toBe('2026-12-18')
        expect(press('Home')).toBe('2026-12-13')
        expect(press('End')).toBe('2026-12-19')
        expect(press('ArrowLeft')).toBe('2026-12-18')
        expect(press('ArrowUp')).toBe('2026-12-11')
      }),
    ).toBe(false)
    // Only a press chooses.
    expect(native.value).toBe('2026-12-10')
    expect(
      cells()
        .filter((cell) => cell.getAttribute('aria-selected') === 'true')
        .map((cell) => cell.dataset.day),
    ).toEqual(['2026-12-10'])
  })

  it('go between two months that are both shown, and draw only past them', () => {
    const { focus, press, drawnAgain } = show('data-months="2"')
    focus('2026-12-31')
    expect(
      drawnAgain(() => expect(press('ArrowRight')).toBe('2027-01-01')),
    ).toBe(false)
    expect(drawnAgain(() => expect(press('PageDown')).toBe('2027-02-01'))).toBe(
      true,
    )
  })

  it('draw another month, or other weeks', () => {
    const month = show()
    month.focus('2026-12-31')
    expect(
      month.drawnAgain(() =>
        expect(month.press('ArrowRight')).toBe('2027-01-01'),
      ),
    ).toBe(true)
    calendar!.destroy()

    // Two weeks from Monday the 14th.
    const weeks = show('data-weeks="2"')
    weeks.native.value = '2026-12-21'
    calendar!.sync()
    weeks.focus('2026-12-21')
    expect(
      weeks.drawnAgain(() =>
        expect(weeks.press('ArrowDown')).toBe('2026-12-28'),
      ),
    ).toBe(true)
  })

  it('skip a weekday that is not shown and stop at the last allowed day', () => {
    const { native, focus, press, drawnAgain } = show(
      'data-weekdays="1,2,3,4,5"',
    )
    native.max = '2026-12-22'
    calendar!.sync()
    focus('2026-12-18')
    expect(
      drawnAgain(() => {
        expect(press('ArrowRight')).toBe('2026-12-21')
        expect(press('ArrowRight')).toBe('2026-12-22')
        expect(press('ArrowRight')).toBe('2026-12-22')
      }),
    ).toBe(false)
  })
})

describe('what looks different is drawn', () => {
  it.each<[string, (root: HTMLElement, native: HTMLInputElement) => void]>([
    ['the value', (_, native) => (native.value = '2026-12-12')],
    ['the first allowed day', (_, native) => (native.min = '2026-12-05')],
    ['the last allowed day', (_, native) => (native.max = '2026-12-20')],
    [
      'the language',
      (root) => root.closest('form')!.setAttribute('lang', 'cs'),
    ],
    ['the first weekday', (root) => (root.dataset.weekStart = '3')],
    ['the weekdays', (root) => (root.dataset.weekdays = '1,2,3')],
    ['the months', (root) => (root.dataset.months = '2')],
    ['weeks', (root) => (root.dataset.weeks = '3')],
    ['the words of a day', (root) => (root.dataset.days = '{}')],
    ['days that are taken away', (root) => root.removeAttribute('data-days')],
  ])('%s', (_, change) => {
    const { root, native, drawnAgain } = show(
      `data-days='{"2026-12-15":{"closed":true,"note":"Free"}}'`,
    )
    expect(
      drawnAgain(() => {
        change(root, native)
        calendar!.sync()
      }),
    ).toBe(true)
    // And once only.
    expect(drawnAgain(() => calendar!.sync())).toBe(false)
  })

  it('a button that is left out, or its words', () => {
    const { root } = show()
    const buttons = () =>
      [...root.querySelectorAll<HTMLElement>('.sf-calendar__action')]
        .filter((button) => !button.hidden)
        .map((button) => button.textContent)
    expect(buttons()).toEqual(['Today', 'Clear'])
    root.dataset.labels = '{"today":"Dnes"}'
    calendar!.sync()
    expect(buttons()).toEqual(['Dnes', 'Clear'])
    root.dataset.clear = 'off'
    calendar!.sync()
    expect(buttons()).toEqual(['Dnes'])
    root.dataset.today = 'off'
    calendar!.sync()
    expect(buttons()).toEqual([])
  })

  it("the form's reset", () => {
    const { root, native, cells } = show()
    const selected = () =>
      cells()
        .filter((cell) => cell.getAttribute('aria-selected') === 'true')
        .map((cell) => cell.dataset.day)
    cells()[19]!.click()
    expect([native.value, ...selected()]).toEqual(['2026-12-20', '2026-12-20'])
    root.closest('form')!.reset()
    vi.advanceTimersByTime(1)
    expect([native.value, ...selected()]).toEqual(['2026-12-10', '2026-12-10'])
  })
})

it('leaves no day to take the focus by itself once it is shown', () => {
  const { root } = show()
  expect(root.querySelectorAll('[autofocus]')).toHaveLength(0)
})
