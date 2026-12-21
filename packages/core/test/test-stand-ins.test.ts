// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { createDialog, initScrollRows, lockScroll } from '../src/ui'
import { addTestStandIns } from '../src/testing'

// R-171: under jsdom, which lacks these (before 31.1.0 also `matchMedia`), `addTestStandIns()` lets the kit's behaviour run
// in a component test; a second call adds nothing.

const lacking = {
  showModal: typeof HTMLDialogElement.prototype.showModal,
  ResizeObserver: typeof window.ResizeObserver,
  checkVisibility: typeof Element.prototype.checkVisibility,
  scrollIntoView: typeof Element.prototype.scrollIntoView,
}
const added = addTestStandIns()

afterEach(() => document.body.replaceChildren())

describe('addTestStandIns under jsdom', () => {
  it('adds what jsdom lacks, once', () => {
    expect(lacking).toEqual({
      showModal: 'undefined',
      ResizeObserver: 'undefined',
      checkVisibility: 'undefined',
      scrollIntoView: 'undefined',
    })
    expect(added).toEqual([
      'HTMLDialogElement.returnValue',
      'HTMLDialogElement.showModal',
      'HTMLDialogElement.show',
      'HTMLDialogElement.close',
      'ResizeObserver',
      'Element.checkVisibility',
      'Element.scrollIntoView',
    ])
    expect(addTestStandIns()).toEqual([])
  })

  it('leaves the matchMedia that jsdom has, which answers for a window 1024px wide', () => {
    expect(matchMedia('(min-width: 60rem)').matches).toBe(true)
    expect(matchMedia('(max-width: 40rem)').matches).toBe(false)
  })

  it('answers media queries where matchMedia is missing: none matches, and listeners can be added', () => {
    const own = window.matchMedia
    Object.assign(window, { matchMedia: undefined })
    expect(addTestStandIns()).toEqual(['matchMedia'])
    const media = matchMedia('(min-width: 60rem)')
    expect(media.matches).toBe(false)
    expect(media.media).toBe('(min-width: 60rem)')
    const listener = () => {}
    media.addEventListener('change', listener)
    media.removeEventListener('change', listener)
    window.matchMedia = own
  })

  it('opens and closes a dialog through createDialog, with its close event and value', async () => {
    document.body.innerHTML = `<button id="opener">Open</button>
      <dialog data-sf-dialog aria-label="Delete"><form method="dialog"><button value="yes">Yes</button></form></dialog>`
    const dialog = document.querySelector('dialog')!
    const controller = createDialog(dialog)
    const events: string[] = []
    dialog.addEventListener('sf:open-change', (event) =>
      events.push(
        String((event as CustomEvent<{ open: boolean }>).detail.open),
      ),
    )
    controller.open(document.querySelector<HTMLElement>('#opener'))
    expect(dialog.open).toBe(true)
    expect(controller.state).toBe('open')
    await controller.close('api')
    expect(dialog.open).toBe(false)
    expect(controller.state).toBe('closed')
    expect(events).toEqual(['true', 'false'])
    dialog.showModal()
    dialog.close('yes')
    expect(dialog.returnValue).toBe('yes')
    await new Promise((done) => dialog.addEventListener('close', done))
  })

  it('refuses showModal on a dialog outside the page, as a browser does', () => {
    expect(() => document.createElement('dialog').showModal()).toThrow(
      /not in a document/,
    )
  })

  it('sets up a scroll row and its Tab stop', () => {
    document.body.innerHTML = `<div data-sf-scroll-row aria-label="Days" role="group">
      <a href="#1">Mon</a><a href="#2" aria-current="date">Tue</a></div>`
    expect(() => initScrollRows()).not.toThrow()
  })

  it('locks the page scroll without an error', () => {
    const release = lockScroll()
    expect(() => release()).not.toThrow()
  })
})
