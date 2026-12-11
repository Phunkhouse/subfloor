// @vitest-environment jsdom
import { addTestStandIns } from '@subfloor/core/testing'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it } from 'vitest'
import { Menu } from '../src/Menu'

// R-171: what the consumer rule "Component tests" says of a Menu under jsdom, which has no popover
// API: its items are in the page, hidden while the menu is closed (so a test finds them with
// `{ hidden: true }`), and pressing one runs its `onSelect`; its button does not open it. It relies
// on jsdom's own stylesheet hiding a closed `[popover]` (`display: none`, jsdom 31): if a jsdom
// upgrade fails it, check that before changing the rule.

addTestStandIns()

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  document.body.replaceChildren()
})

it('renders a closed menu whose items are hidden and still run their onSelect', () => {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const chosen: string[] = []
  flushSync(() =>
    root.render(
      <Menu
        label="Actions"
        menuLabel="Actions"
        items={[{ label: 'Copy', onSelect: () => chosen.push('Copy') }]}
      />,
    ),
  )
  unmount = () => flushSync(() => root.unmount())
  const item = host.querySelector<HTMLElement>('[role="menuitem"]')!
  expect(item.textContent).toBe('Copy')
  expect(getComputedStyle(item.closest('[popover]')!).display).toBe('none')
  host.querySelector<HTMLElement>('[aria-haspopup="menu"]')!.click()
  expect(getComputedStyle(item.closest('[popover]')!).display).toBe('none')
  item.click()
  expect(chosen).toEqual(['Copy'])
})
