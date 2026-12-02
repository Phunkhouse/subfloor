import { Segmented, ThemeMenu } from '@subfloor/react'
import {
  getThemeChoice,
  setThemeChoice,
  isThemeChoice,
  type ThemeChoice,
} from '@subfloor/core'
import { useEffect, useRef, useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  document.addEventListener('sf:theme-change', onChange)
  return () => document.removeEventListener('sf:theme-change', onChange)
}

/** Demo and test target: the menu in a bar, and the same choice as a row in the settings. */
export default function ReactThemeDemo() {
  // The server cannot know the choice: it renders "system", and React reads the page after.
  const choice = useSyncExternalStore<ThemeChoice>(
    subscribe,
    getThemeChoice,
    () => 'system',
  )

  // For the tests: React has hydrated everything here.
  const section = useRef<HTMLElement>(null)
  useEffect(() => section.current?.setAttribute('data-hydrated', ''), [])

  return (
    <section ref={section} className="demo stack" aria-label="React demo">
      <div className="theme-bar">
        <strong>React app</strong>
        <ThemeMenu id="react-theme" />
      </div>
      <Segmented
        id="react-theme-row"
        label="Appearance"
        value={choice}
        onValueChange={(next) => {
          if (isThemeChoice(next)) setThemeChoice(next)
        }}
        options={[
          { value: 'system', label: 'System' },
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
        ]}
      />
    </section>
  )
}
