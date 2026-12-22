'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/popover.css'
import '@subfloor/core/styles/menu.css'
import '@subfloor/core/styles/button.css'
import '@subfloor/core/styles/theme-menu.css'
import { createThemeMenu, type ThemeChoice } from '@subfloor/core'
import {
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
} from 'react'
import type { PopoverPlacement } from './placement'

export interface ThemeMenuLabels {
  /** The button's and the menu's name. */
  menu: string
  system: string
  light: string
  dark: string
}

export const THEME_MENU_LABELS: ThemeMenuLabels = {
  menu: 'Theme',
  system: 'System',
  light: 'Light',
  dark: 'Dark',
}

export interface ThemeMenuProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'popover' | 'children'
> {
  /** The words, in the page's language; English by default. */
  labels?: Partial<ThemeMenuLabels>
  /** The `localStorage` key; the same as in `themeScript`. */
  storageKey?: string
  /** Where it opens; it flips at a screen edge. */
  placement?: PopoverPlacement
  /** Props for the button. */
  triggerProps?: ComponentPropsWithoutRef<'button'>
}

const CHOICES: ThemeChoice[] = ['system', 'light', 'dark']

/** The three icons: half dark for the device's choice, a sun and a moon. */
function Icon({ choice }: { choice: ThemeChoice }) {
  return (
    <svg
      className="sf-theme-menu__icon"
      data-choice={choice}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      {choice === 'system' ? (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
        </>
      ) : choice === 'light' ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      ) : (
        <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
      )}
    </svg>
  )
}

/**
 * The user's choice of light, dark or the device's: an icon button that opens a menu of the three,
 * the @subfloor/core theme menu markup, handed to `createThemeMenu`, which stores the choice and
 * marks it. Put `themeScript()` first in `<head>`, so the page is never drawn in the other theme.
 * It renders closed and unmarked on the server.
 */
export function ThemeMenu({
  labels,
  storageKey,
  placement = 'bottom-end',
  triggerProps,
  className,
  id,
  style,
  ...rest
}: ThemeMenuProps) {
  const words = { ...THEME_MENU_LABELS, ...labels }
  const autoId = useId()
  const menuId = id ?? `sf${autoId.replaceAll(':', '')}`
  const anchor = `--sf-anchor-${menuId}`
  const ref = useRef<HTMLDivElement>(null)
  const mounted = useRef(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    mounted.current = true
    const themeMenu = createThemeMenu(element)
    return () => {
      mounted.current = false
      // As in Menu: Strict Mode sets up again at once, and must not close an open menu.
      queueMicrotask(() => {
        if (!mounted.current) themeMenu.destroy()
      })
    }
  }, [])

  return (
    <>
      <button
        type="button"
        aria-label={words.menu}
        {...triggerProps}
        id={triggerProps?.id ?? `${menuId}-trigger`}
        className={
          triggerProps?.className
            ? `sf-button sf-theme-menu__trigger ${triggerProps.className}`
            : 'sf-button sf-theme-menu__trigger'
        }
        data-variant="quiet"
        data-icon-only=""
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-controls={menuId}
        style={{ anchorName: anchor, ...triggerProps?.style }}
      >
        <span className="sf-button__label">
          {CHOICES.map((choice) => (
            <Icon key={choice} choice={choice} />
          ))}
        </span>
      </button>
      <div
        {...rest}
        ref={ref}
        id={menuId}
        popover="auto"
        role="menu"
        aria-label={words.menu}
        className={
          className
            ? `sf-popover sf-menu sf-theme-menu ${className}`
            : 'sf-popover sf-menu sf-theme-menu'
        }
        data-sf-theme-menu=""
        data-storage-key={storageKey}
        data-placement={placement}
        style={{ positionAnchor: anchor, ...style }}
      >
        {CHOICES.map((choice) => (
          <button
            key={choice}
            type="button"
            className="sf-menu__item"
            role="menuitemradio"
            aria-checked="false"
            tabIndex={-1}
            data-value={choice}
          >
            <Icon choice={choice} />
            <span className="sf-menu__label">{words[choice]}</span>
          </button>
        ))}
      </div>
    </>
  )
}
