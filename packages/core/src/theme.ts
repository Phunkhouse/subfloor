/**
 * The user's choice of light or dark (R-76 to R-78, docs/SPEC.md; decision 0020). The platform
 * draws a page in light or dark by its `color-scheme`, and the kit's colours follow it (R-41), but
 * it has no place to keep a user's choice. This keeps it in `localStorage`, applies it to `<html>`
 * before the first paint (`themeScript`), and keeps the tabs of the same site in step.
 *
 * A choice sets, on `<html>`:
 * - `system`: no `data-theme`, and `color-scheme: light dark`, so the device decides;
 * - `light` or `dark`: `data-theme="light"` or `"dark"`, and that `color-scheme`.
 *
 * `system` is not stored: the key is removed, as Santana and Moneyverse do, so a project can keep
 * its users' choices by passing its own key.
 */

export type ThemeChoice = 'system' | 'light' | 'dark'

export const THEME_CHOICES: readonly ThemeChoice[] = ['system', 'light', 'dark']

/** The `localStorage` key, unless the project passes its own. */
export const THEME_STORAGE_KEY = 'sf-theme'

export interface ThemeChangeDetail {
  choice: ThemeChoice
}

declare global {
  interface DocumentEventMap {
    'sf:theme-change': CustomEvent<ThemeChangeDetail>
  }
}

export const isThemeChoice = (value: unknown): value is ThemeChoice =>
  value === 'system' || value === 'light' || value === 'dark'

function apply(choice: ThemeChoice) {
  const root = document.documentElement
  if (choice === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', choice)
  root.style.colorScheme = choice === 'system' ? 'light dark' : choice
  document.dispatchEvent(
    new CustomEvent('sf:theme-change', { detail: { choice } }),
  )
}

/** The choice the page shows now, read from `<html>`. */
export function getThemeChoice(): ThemeChoice {
  const theme = document.documentElement.getAttribute('data-theme')
  return theme === 'light' || theme === 'dark' ? theme : 'system'
}

/**
 * Applies a choice to the page and stores it. Where storage is blocked (some private windows),
 * the choice still holds on this page. Dispatches `sf:theme-change` on `document`.
 */
export function setThemeChoice(
  choice: ThemeChoice,
  storageKey: string = THEME_STORAGE_KEY,
): void {
  try {
    if (choice === 'system') localStorage.removeItem(storageKey)
    else localStorage.setItem(storageKey, choice)
  } catch {
    // Storage is blocked: the page keeps the choice until it is left.
  }
  apply(choice)
}

/**
 * The script to put first in `<head>`, inline: it applies the stored choice before the page is
 * drawn, so it never shows the other theme first. In Next.js, `<html>` then needs
 * `suppressHydrationWarning`, as the script changes its attributes before React hydrates.
 */
export function themeScript(storageKey: string = THEME_STORAGE_KEY): string {
  // `<` escaped, so a key can never end the inline <script> it is written into.
  const key = JSON.stringify(storageKey).replaceAll('<', '\\u003c')
  return `(function(){var t;try{t=localStorage.getItem(${key})}catch(e){}var r=document.documentElement;if(t==="light"||t==="dark"){r.setAttribute("data-theme",t);r.style.colorScheme=t}else{r.removeAttribute("data-theme");r.style.colorScheme="light dark"}})()`
}

const synced = new Map<string, { count: number; stop: () => void }>()

/**
 * Applies a choice made in another tab of the same site (the `storage` event). Returns a function
 * that stops it; the theme menu calls it for its own key.
 */
export function syncTheme(storageKey: string = THEME_STORAGE_KEY): () => void {
  let entry = synced.get(storageKey)
  if (!entry) {
    const onStorage = (event: StorageEvent) => {
      // `key` is null when another tab cleared all of the site's storage.
      if (event.key !== storageKey && event.key !== null) return
      const value = event.key === null ? null : event.newValue
      apply(value === 'light' || value === 'dark' ? value : 'system')
    }
    window.addEventListener('storage', onStorage)
    entry = {
      count: 0,
      stop: () => window.removeEventListener('storage', onStorage),
    }
    synced.set(storageKey, entry)
  }
  entry.count++
  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    const current = synced.get(storageKey)
    if (!current || --current.count > 0) return
    current.stop()
    synced.delete(storageKey)
  }
}
