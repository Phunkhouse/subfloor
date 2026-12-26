// @vitest-environment happy-dom
import {
  createNumberField,
  destroyNumberFields,
  initNumberFields,
  NUMBER_PATTERN,
} from '@subfloor/core'
import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NumberField } from '../src/NumberField'

// R-217: the kit's pattern is on a number field only while the script is not running.

let root: Root | undefined
afterEach(() => {
  flushSync(() => root?.unmount())
  root = undefined
  destroyNumberFields()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

const input = () => document.querySelector('input')!
function plain(pattern: string) {
  document.body.innerHTML = '<div data-sf-number><input type="text"></div>'
  input().setAttribute('pattern', pattern)
  return createNumberField(document.querySelector('div')!)!
}

describe('the pattern of a number field', () => {
  it('goes when the script starts and is back when it is removed', () => {
    const field = plain(NUMBER_PATTERN)
    expect(input().hasAttribute('pattern')).toBe(false)
    field.destroy()
    expect(input().getAttribute('pattern')).toBe(NUMBER_PATTERN)
  })

  it("stays when it is the page's own", () => {
    const field = plain('[0-9]{2}')
    expect(input().getAttribute('pattern')).toBe('[0-9]{2}')
    field.destroy()
    expect(input().getAttribute('pattern')).toBe('[0-9]{2}')
  })

  it.each([
    ['React starts the script', false],
    ["a page's script ran before React", true],
  ])('is gone without a hydration warning: %s', async (_, early) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const app = (label: string) => (
      <StrictMode>
        <NumberField label={label} defaultValue={2} />
      </StrictMode>
    )
    const box = document.body.appendChild(document.createElement('div'))
    box.innerHTML = renderToString(app('Amount'))
    expect(input().getAttribute('pattern')).toBe(NUMBER_PATTERN)
    if (early) initNumberFields()

    flushSync(() => {
      root = hydrateRoot(box, app('Amount'))
    })
    await vi.waitFor(() => expect(input().hasAttribute('pattern')).toBe(false))
    await new Promise((resolve) => setTimeout(resolve, 20))
    // A later render does not put it back.
    flushSync(() => root!.render(app('Price')))
    expect(document.querySelector('label')!.textContent).toContain('Price')
    expect(input().hasAttribute('pattern')).toBe(false)
    expect(error).not.toHaveBeenCalled()
  })
})
