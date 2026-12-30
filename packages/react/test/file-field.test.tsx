// @vitest-environment happy-dom
import { destroyFileFields, initFileFields } from '@subfloor/core'
import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FileField } from '../src/FileField'

// R-225: a file chosen before React hydrates. The core's script may have written its name already,
// beside an Astro FileField, in an element that React renders empty.

let root: Root | undefined
afterEach(() => {
  flushSync(() => root?.unmount())
  root = undefined
  destroyFileFields()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('a file chosen before React hydrates', () => {
  it.each([
    ['React starts the script', false],
    ["a page's script ran before React", true],
  ])(
    'is named, and reported once, without a hydration warning: %s',
    async (_, early) => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const report = vi.fn()
      const app = (label: string) => (
        <StrictMode>
          <FileField label={label} onFileChange={report} />
        </StrictMode>
      )
      const box = document.body.appendChild(document.createElement('div'))
      box.innerHTML = renderToString(app('Document'))
      const input = document.querySelector('input')!
      const name = () => document.querySelector('.sf-file__name')!.textContent
      const file = new File(['contents'], 'report.pdf')
      Object.defineProperty(input, 'files', { value: [file] })
      if (early) {
        initFileFields()
        expect(name()).toBe('report.pdf')
      }

      flushSync(() => {
        root = hydrateRoot(box, app('Document'))
      })
      await vi.waitFor(() => expect(report).toHaveBeenCalled())
      // The event that made React hydrate may come after it.
      input.dispatchEvent(new Event('change', { bubbles: true }))
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(report.mock.calls).toEqual([[file]])
      expect(name()).toBe('report.pdf')

      // A later render leaves the name.
      flushSync(() => root!.render(app('Contract')))
      expect(document.querySelector('label')!.textContent).toBe('Contract')
      expect(name()).toBe('report.pdf')
      expect(document.querySelector('input')).toBe(input)
      expect(error).not.toHaveBeenCalled()
    },
  )
})
