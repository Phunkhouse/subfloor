// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { addTestStandIns } from '../src/testing'

// R-171: happy-dom has all of these, so the helper leaves its own in place.
it('adds nothing under happy-dom', () => {
  const own = HTMLDialogElement.prototype.showModal
  expect(addTestStandIns()).toEqual([])
  expect(HTMLDialogElement.prototype.showModal).toBe(own)
})
