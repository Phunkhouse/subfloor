// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createCalendar, type CalendarController } from '../src/calendar-field'

// R-209: a calendar on a page that stays open over midnight.

let calendar: CalendarController | undefined
let changes = 0

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 18, 23, 59, 58) })
  changes = 0
})
afterEach(() => {
  calendar?.destroy()
  vi.useRealTimers()
})

function show(attributes: string) {
  document.body.innerHTML = `<div data-sf-calendar ${attributes}><input type="date" value="2026-12-10"></div>`
  const root = document.body.firstElementChild as HTMLElement
  calendar = createCalendar(root)!
  const native = root.querySelector('input')!
  native.addEventListener('change', () => changes++)
  return {
    native,
    today: [...root.querySelectorAll<HTMLElement>('.sf-calendar__action')].find(
      (button) => button.textContent === 'Today',
    )!,
    marked: () =>
      [...root.querySelectorAll<HTMLElement>('[aria-current="date"]')].map(
        (day) => day.dataset.day,
      ),
  }
}
const usable = (button: HTMLElement) =>
  button.getAttribute('aria-disabled') !== 'true'

it.each([
  ['a closed day', `data-days='{"2026-12-19":{"closed":true}}'`],
  ['a weekday that is not shown', 'data-weekdays="1,2,3,4,5"'],
])('marks the new day and refuses it when it is %s', (_, attributes) => {
  const { native, today, marked } = show(attributes)
  expect(marked()).toEqual(['2026-12-18'])
  expect(usable(today)).toBe(true)
  vi.advanceTimersByTime(4000)
  expect(usable(today)).toBe(false)
  expect(marked()).not.toContain('2026-12-18')
  today.click()
  expect([native.value, changes]).toEqual(['2026-12-10', 0])
})

it('lets the new day be chosen when only yesterday was closed, night after night', () => {
  const { native, today, marked } = show(
    `data-days='{"2026-12-18":{"closed":true},"2026-12-20":{"closed":true}}'`,
  )
  expect(usable(today)).toBe(false)
  vi.advanceTimersByTime(4000)
  expect(marked()).toEqual(['2026-12-19'])
  today.click()
  expect([native.value, changes]).toEqual(['2026-12-19', 1])
  vi.advanceTimersByTime(864e5)
  expect(marked()).toEqual(['2026-12-20'])
  expect(usable(today)).toBe(false)
})

it('looks again when the page returns, and before a press, without its timer', () => {
  const closed = `data-days='{"2026-12-19":{"closed":true}}'`
  const slept = show(closed)
  // The clock went on, the timers did not: the computer slept.
  vi.setSystemTime(new Date(2026, 11, 19, 8))
  document.dispatchEvent(new Event('visibilitychange'))
  expect(slept.marked()).toEqual(['2026-12-19'])
  expect(usable(slept.today)).toBe(false)
  calendar!.destroy()

  vi.setSystemTime(new Date(2026, 11, 18, 23))
  const { native, today } = show(closed)
  vi.setSystemTime(new Date(2026, 11, 19, 8))
  today.click()
  expect([native.value, changes]).toEqual(['2026-12-10', 0])
})

it('leaves nothing waiting once it is destroyed', () => {
  show('')
  expect(vi.getTimerCount()).toBe(1)
  calendar!.destroy()
  expect(vi.getTimerCount()).toBe(0)
})
