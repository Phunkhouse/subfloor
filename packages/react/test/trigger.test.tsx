// @vitest-environment happy-dom
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Menu } from '../src/Menu'
import { Popover } from '../src/Popover'

// R-163: `triggerVariant` draws a Menu's or Popover's button as a Button; without it, the button
// keeps whatever the project passed in `triggerProps`, as before (a project may still set its own
// `data-variant` there until it moves to the prop).

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  unmount = undefined
  document.body.replaceChildren()
})

function trigger(node: ReactNode) {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  flushSync(() => root.render(node))
  unmount = () => flushSync(() => root.unmount())
  return host.querySelector('button')!
}

// A project's own attributes, as it passed them before `triggerVariant` existed.
const own = {
  className: 'mine',
  'data-variant': 'own',
} as ComponentPropsWithoutRef<'button'>

const items = [{ label: 'Edit' }]

describe("a Menu's and a Popover's button (R-163)", () => {
  it('without triggerVariant, keeps the data-variant and class from triggerProps', () => {
    for (const node of [
      <Menu
        label="Actions"
        menuLabel="Actions"
        items={items}
        triggerProps={own}
      />,
      <Popover label="Filters" triggerProps={own}>
        …
      </Popover>,
    ]) {
      const button = trigger(node)
      expect(button.getAttribute('data-variant')).toBe('own')
      expect(button.className).toBe('mine')
      expect(button.querySelector('.sf-button__label')).toBeNull()
      unmount?.()
    }
  })

  it('with triggerVariant, is a Button of that variant, with the class from triggerProps after it', () => {
    for (const node of [
      <Menu
        label="Actions"
        menuLabel="Actions"
        items={items}
        triggerProps={own}
        triggerVariant="primary"
        caret
      />,
      <Popover
        label="Filters"
        triggerProps={own}
        triggerVariant="primary"
        caret
      >
        …
      </Popover>,
    ]) {
      const button = trigger(node)
      expect(button.getAttribute('data-variant')).toBe('primary')
      expect(button.className).toBe('sf-button mine')
      expect(
        button.querySelector(':scope > .sf-button__label > .sf-caret'),
      ).not.toBeNull()
      unmount?.()
    }
  })
})
