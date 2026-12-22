// @vitest-environment happy-dom
import type { DayRange } from '@subfloor/core'
import { createRef, StrictMode, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it } from 'vitest'
import { Calendar } from '../src/Calendar'

// R-211: a Calendar whose `mode` changes in place starts anew, as with `key={mode}`.

let root: Root | undefined
afterEach(() => {
  flushSync(() => root?.unmount())
  document.body.replaceChildren()
})

type Mode = 'single' | 'range'
const later = () => new Promise((resolve) => setTimeout(resolve, 5))
const ref = createRef<HTMLDivElement>()
let calls: unknown[] = []

function Filter({ mode, controlled }: { mode: Mode; controlled: boolean }) {
  const [day, setDay] = useState('2026-12-10')
  const [range, setRange] = useState<DayRange>({
    start: '2026-12-12',
    end: '2026-12-14',
  })
  return (
    <form>
      {mode === 'range' ? (
        <Calendar
          ref={ref}
          mode="range"
          startName="from"
          endName="to"
          {...(controlled
            ? { value: range }
            : { defaultValue: { start: '2026-12-12', end: '2026-12-14' } })}
          onValueChange={(next) => {
            calls.push(next)
            setRange(next)
          }}
        />
      ) : (
        <Calendar
          ref={ref}
          name="day"
          {...(controlled ? { value: day } : { defaultValue: '2026-12-10' })}
          onValueChange={(next) => {
            calls.push(next)
            setDay(next)
          }}
        />
      )}
    </form>
  )
}

const cases = [true, false].flatMap((controlled) =>
  [true, false].flatMap((strict) =>
    [true, false].map((hydrated) => ({ controlled, strict, hydrated })),
  ),
)

describe.each(cases)(
  'a mode that changes (controlled $controlled, strict $strict, hydrated $hydrated)',
  ({ controlled, strict, hydrated }) => {
    const app = (mode: Mode) => {
      const filter = <Filter mode={mode} controlled={controlled} />
      return strict ? <StrictMode>{filter}</StrictMode> : filter
    }
    const start = async (mode: Mode) => {
      calls = []
      const host = document.createElement('div')
      document.body.append(host)
      if (hydrated) {
        host.innerHTML = renderToString(app(mode))
        flushSync(() => (root = hydrateRoot(host, app(mode))))
      } else {
        root = createRoot(host)
        flushSync(() => root!.render(app(mode)))
      }
      await later()
    }
    const change = async (mode: Mode) => {
      flushSync(() => root!.render(app(mode)))
      await later()
      // One set of days: the old one is gone, the new one was made once.
      expect(document.querySelectorAll('.sf-calendar-field__ui')).toHaveLength(
        1,
      )
      expect(ref.current).toBe(document.querySelector('.sf-calendar-field'))
    }
    const press = async (day: string) => {
      document.querySelector<HTMLElement>(`[data-day="${day}"]`)!.click()
      await later()
    }
    const sent = () =>
      Object.fromEntries(new FormData(document.querySelector('form')!))

    it('gives a range after one day, and one day after a range', async () => {
      await start('single')
      await press('2026-12-11')
      expect(calls).toEqual(['2026-12-11'])

      await change('range')
      expect(calls).toHaveLength(1)
      expect(sent()).toEqual({ from: '2026-12-12', to: '2026-12-14' })
      await press('2026-12-16')
      await press('2026-12-18')
      expect(calls.slice(1)).toEqual([
        { start: '2026-12-16', end: '2026-12-16' },
        { start: '2026-12-16', end: '2026-12-18' },
      ])
      expect(sent()).toEqual({ from: '2026-12-16', to: '2026-12-18' })

      // A parent's own value is as it left it; without one, the first day is back.
      await change('single')
      expect(calls).toHaveLength(3)
      expect(sent()).toEqual({ day: controlled ? '2026-12-11' : '2026-12-10' })
      await press('2026-12-21')
      expect(calls.slice(3)).toEqual(['2026-12-21'])
      expect(sent()).toEqual({ day: '2026-12-21' })
    })

    it('keeps its elements and choice when the mode stays', async () => {
      await start('single')
      await press('2026-12-11')
      const before = ref.current
      await change('single')
      expect(ref.current).toBe(before)
      expect(sent()).toEqual({ day: '2026-12-11' })
    })
  },
)
