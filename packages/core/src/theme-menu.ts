import { createMenu, type MenuController } from './menu'
import {
  getThemeChoice,
  isThemeChoice,
  setThemeChoice,
  syncTheme,
  THEME_STORAGE_KEY,
} from './theme'

// The type too, from here: an ejected adapter imports everything from this module (R-203).
export type { ThemeChoice } from './theme'

/**
 * The theme menu (`[popover][data-sf-theme-menu]`): a menu of three `role="menuitemradio"` items
 * (`data-value` `system`, `light` and `dark`) that sets the user's choice (`./theme`). The menu
 * gives the keyboard and closing (R-19); this marks the current choice with `aria-checked`, also
 * when it changes elsewhere (another tab, a Segmented row in the settings), and stores a new one
 * (R-79). The button's icon follows `data-theme` on `<html>` by CSS, so it is right before this
 * runs. `data-storage-key` on the menu replaces the default `localStorage` key.
 *
 * Not `data-sf-menu`: `initMenus` and `destroyMenus` leave it to this.
 */

export interface ThemeMenuController {
  /** The menu under it. */
  readonly menu: MenuController
  /** Removes the theme menu and the menu behaviour. */
  destroy(): void
}

const themeMenus = new WeakMap<HTMLElement, ThemeMenuController>()
const live = new Set<ThemeMenuController>()

/** Adds the theme menu behaviour to an element, or returns its controller. */
export function createThemeMenu(element: HTMLElement): ThemeMenuController {
  const existing = themeMenus.get(element)
  if (existing) return existing

  const storageKey = element.dataset.storageKey || THEME_STORAGE_KEY
  const menu = createMenu(element)
  const abort = new AbortController()
  const on = { signal: abort.signal }
  const stopSync = syncTheme(storageKey)

  const mark = () => {
    const choice = getThemeChoice()
    for (const item of element.querySelectorAll<HTMLElement>(
      '[role="menuitemradio"]',
    ))
      item.setAttribute('aria-checked', String(item.dataset.value === choice))
  }

  element.addEventListener(
    'sf:select',
    (event) => {
      if (isThemeChoice(event.detail.value))
        setThemeChoice(event.detail.value, storageKey)
    },
    on,
  )
  document.addEventListener('sf:theme-change', mark, on)
  mark()

  const themeMenu: ThemeMenuController = {
    menu,
    destroy() {
      abort.abort()
      stopSync()
      menu.destroy()
      themeMenus.delete(element)
      live.delete(themeMenu)
    },
  }
  themeMenus.set(element, themeMenu)
  live.add(themeMenu)
  return themeMenu
}

/** Adds the behaviour to every `[data-sf-theme-menu]` under `root`. Safe to call again. */
export function initThemeMenus(
  root: ParentNode = document,
): ThemeMenuController[] {
  return [...root.querySelectorAll<HTMLElement>('[data-sf-theme-menu]')].map(
    createThemeMenu,
  )
}

/** Removes the behaviour from every theme menu (before a client-side page swap, for example). */
export function destroyThemeMenus(): void {
  for (const themeMenu of [...live]) themeMenu.destroy()
}
