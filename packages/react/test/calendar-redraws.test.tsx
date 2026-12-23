// @vitest-environment happy-dom
import type { DayRange } from '@subfloor/core'
import { StrictMode, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Calendar } from '../src/Calendar'

// R-212: a Calendar draws its days again only when they look different.

let root: Root | undefined
let calls: string[] = []
afterEach(() => {
  flushSync(() => root?.unmount())
  document.body.replaceChildren()
  calls = []
})
const later = () => new Promise((resolve) => setTimeout(resolve, 5))

function Stay({ refuses }: { refuses: boolean }) {
  const [count, setCount] = useState(0)
  const [stay, setStay] = useState<DayRange>({
    start: '2026-12-10',
    end: '2026-12-10',
  })
  return (
    <div data-count={count}>
      <button id="render" onClick={() => setCount((n) => n + 1)} />
      <Calendar
        mode="range"
        months={2}
        value={stay}
        // A new object each time, as most parents write it.
        days={{ '2026-12-24': { closed: true, note: 'Closed' } }}
        onValueChange={(next) => {
          calls.push(`${next.start}/${next.end}`)
          if (!refuses) setStay(next)
        }}
      />
    </div>
  )
}

async function mount(strict: boolean, refuses = false) {
  const box = document.body.appendChild(document.createElement('div'))
  root = createRoot(box)
  const stay = <Stay refuses={refuses} />
  flushSync(() => root!.render(strict ? <StrictMode>{stay}</StrictMode> : stay))
  await later()
}
const day = (date: string) =>
  document.querySelector<HTMLElement>(`[data-day="${date}"]`)!
const selected = () =>
  [...document.querySelectorAll<HTMLElement>('[aria-selected="true"]')].map(
    (cell) => cell.dataset.day,
  )
/** How often a month was drawn during `act`. */
async function drawn(act: () => void) {
  const draw = vi.spyOn(Element.prototype, 'replaceChildren')
  flushSync(act)
  await later()
  const grids = draw.mock.contexts.filter((element) =>
    (element as Element).classList.contains('sf-calendar__grid'),
  )
  draw.mockRestore()
  return grids.length
}

describe.each([
  ['in production', false],
  ['in Strict Mode', true],
])('%s', (_, strict) => {
  it("keeps its days and the focus when its parent's render changes nothing", async () => {
    await mount(strict)
    day('2026-12-10').focus()
    expect(await drawn(() => document.getElementById('render')!.click())).toBe(
      0,
    )
    expect(document.querySelector('[data-count="1"]')).not.toBeNull()
    expect(document.activeElement).toBe(day('2026-12-10'))
  })

  it('draws a choice once', async () => {
    await mount(strict)
    // Two months, each once.
    expect(await drawn(() => day('2026-12-12').click())).toBe(2)
    expect(selected()).toEqual(['2026-12-10', '2026-12-11', '2026-12-12'])
    expect(calls).toEqual(['2026-12-10/2026-12-12'])
  })

  it('shows its value again when the parent refuses a choice', async () => {
    await mount(strict, true)
    flushSync(() => day('2026-12-12').click())
    await later()
    expect(calls).toEqual(['2026-12-10/2026-12-12'])
    expect(selected()).toEqual(['2026-12-10'])
  })
})
