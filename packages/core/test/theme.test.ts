import { afterEach, describe, expect, it, vi } from 'vitest'
import { syncTheme, themeScript } from '../src/theme'

// The logic of the theme module that the browser tests do not reach: the early script with a
// project's own key, and how `syncTheme` shares one `storage` listener (R-77, R-79). What a choice
// does to a page is proven in the browser (apps/playground/e2e/theme-menu.spec.ts).

/** A stand-in for `<html>`: its attributes and `style.colorScheme`. */
function fakeRoot() {
  const attributes = new Map<string, string>()
  return {
    attributes,
    style: { colorScheme: '' },
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
    getAttribute: (name: string) => attributes.get(name) ?? null,
  }
}

/** Runs the early script against a stored value (or a storage that throws). */
function runScript(script: string, stored: string | null | Error) {
  const root = fakeRoot()
  const asked: string[] = []
  const localStorage = {
    getItem(key: string) {
      asked.push(key)
      if (stored instanceof Error) throw stored
      return stored
    },
  }
  new Function('localStorage', 'document', script)(localStorage, {
    documentElement: root,
  })
  return {
    asked,
    theme: root.getAttribute('data-theme'),
    scheme: root.style.colorScheme,
  }
}

describe('themeScript', () => {
  it('applies a stored light or dark, and the device for anything else', () => {
    expect(runScript(themeScript(), 'dark')).toEqual({
      asked: ['sf-theme'],
      theme: 'dark',
      scheme: 'dark',
    })
    expect(runScript(themeScript(), 'light')).toMatchObject({
      theme: 'light',
      scheme: 'light',
    })
    for (const stored of [null, 'sepia', new Error('blocked')])
      expect(runScript(themeScript(), stored)).toMatchObject({
        theme: null,
        scheme: 'light dark',
      })
  })

  it("reads the project's own key, whatever characters it has", () => {
    for (const key of ['mv-theme', 'my "theme" key', "it's\\here"])
      expect(runScript(themeScript(key), 'dark').asked).toEqual([key])
  })

  it('cannot end the inline script it is written into', () => {
    const script = themeScript('</script><script>alert(1)</script>')
    expect(script).not.toContain('</script')
    expect(runScript(script, null).asked).toEqual([
      '</script><script>alert(1)</script>',
    ])
  })
})

describe('syncTheme', () => {
  const listeners = new Set<
    (event: { key: string | null; newValue: string | null }) => void
  >()
  let root = fakeRoot()

  function stubPage() {
    listeners.clear()
    root = fakeRoot()
    vi.stubGlobal('window', {
      addEventListener: (_: string, fn: never) => listeners.add(fn),
      removeEventListener: (_: string, fn: never) => listeners.delete(fn),
    })
    vi.stubGlobal('document', {
      documentElement: root,
      dispatchEvent: () => true,
    })
  }
  const storage = (key: string | null, newValue: string | null) => {
    for (const listener of listeners) listener({ key, newValue })
  }

  afterEach(() => vi.unstubAllGlobals())

  it('shares one listener per key, until the last one stops', () => {
    stubPage()
    const first = syncTheme()
    const second = syncTheme()
    const other = syncTheme('mv-theme')
    expect(listeners.size).toBe(2)
    first()
    first()
    expect(listeners.size).toBe(2)
    second()
    expect(listeners.size).toBe(1)
    other()
    expect(listeners.size).toBe(0)
  })

  it("applies another tab's choice for its key only, and the device when storage is cleared", () => {
    stubPage()
    const stop = syncTheme()
    storage('sf-theme', 'dark')
    expect(root.getAttribute('data-theme')).toBe('dark')
    storage('another-key', 'light')
    expect(root.getAttribute('data-theme')).toBe('dark')
    storage(null, null)
    expect(root.getAttribute('data-theme')).toBeNull()
    expect(root.style.colorScheme).toBe('light dark')
    stop()
  })
})
