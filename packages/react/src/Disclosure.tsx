'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/disclosure.css'
import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'
import { Count } from './Count'
import { given } from './given'
import { useEarlyChange } from './useEarlyChange'

interface DisclosureTitle {
  /** What the summary says: it names the section, and is read as a button that opens it. */
  title: ReactNode
  /**
   * The title's element: a `span` by default, or a heading at your page's level, inside the
   * summary (R-148).
   */
  titleAs?: 'span' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | undefined
  /** A number after the title, such as how many things the section holds; part of its name. */
  count?: ReactNode
  /**
   * Your own drawing before the title, such as an SVG (R-170): hidden from screen readers, in the
   * title's colour (`currentColor`), at the size you draw it.
   */
  icon?: ReactNode
  summary?: undefined
}

interface DisclosureSummary {
  /**
   * Your own summary in place of `title` (R-169): a picture, a heading (with the class
   * `sf-disclosure__title` for the title's look), a date, a `ButtonLook`. Its text is the name of
   * the button that opens it, so nothing in it may be pressed or focused: no buttons, links or
   * fields. The kit keeps the marker, the touch target and the focus ring.
   */
  summary: ReactNode
  title?: undefined
  titleAs?: undefined
  count?: undefined
  icon?: undefined
}

interface DisclosureBase extends Omit<
  ComponentPropsWithRef<'details'>,
  'title' | 'open' | 'children'
> {
  /**
   * Where the marker is: before the title (`start`, the default), or at the end of the row,
   * pointing down while closed and up while open (`end`; R-168).
   */
  marker?: 'start' | 'end' | undefined
  /**
   * Your own marker in place of the kit's, such as a line chevron, drawn pointing down (R-177): the
   * kit turns it (to the end of the line while closed before the title, up while open at the end),
   * hides it from screen readers and colours it with `--sf-disclosure-marker-color`. Give the
   * drawing a width and height: the kit does not size it.
   */
  markerIcon?: ReactNode
  /**
   * Open or closed when controlled, such as held open while a search finds something in it. With a
   * shared `name`, the browser closes the others when one opens: take their `onOpenChange(false)`,
   * or each is opened again and closes the new one.
   */
  open?: boolean | undefined
  /** Open at first when uncontrolled. */
  defaultOpen?: boolean | undefined
  /** Called with the new state, also once for a press made before React hydrated. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Disclosures with the same `name` open one at a time: the browser closes the others. */
  name?: string | undefined
  /** The section. */
  children?: ReactNode
}

/** A `title` (with `titleAs` and `count`), or your own `summary`: one of the two. */
export type DisclosureProps = DisclosureBase &
  (DisclosureTitle | DisclosureSummary)

/**
 * A section that its summary shows or hides: native `<details>` and `<summary>` (R-146 to R-149,
 * D-39). It works without JavaScript; the script only reports changes and keeps a controlled
 * `open`. `ref` reaches the `<details>`.
 */
export function Disclosure({
  title,
  titleAs: Title = 'span',
  count,
  icon,
  summary,
  marker,
  markerIcon,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  ref,
  onToggle,
  children,
  ...details
}: DisclosureProps) {
  const element = useRef<HTMLDetailsElement>(null)
  useImperativeHandle(ref, () => element.current as HTMLDetailsElement, [])
  const latest = useRef(open)
  // What the page last showed: the browser sends `toggle` also for a `<details>` rendered open,
  // and for a change the script made, which are not the visitor's.
  const shown = useRef(open ?? defaultOpen)
  const show = (details: HTMLDetailsElement, value: boolean) => {
    shown.current = value
    if (details.open !== value) details.open = value
  }
  // The parent's last `open`, so only a change of it is shown here: at first, a press made before
  // React hydrated is the early report's (below), and a press the parent did not take is undone
  // after `toggle`.
  const parent = useRef(open)
  useLayoutEffect(() => {
    latest.current = open
    if (open === parent.current) return
    parent.current = open
    if (open !== undefined && element.current) show(element.current, open)
  })

  const repeated = useEarlyChange<boolean>({
    read: () => element.current?.open,
    write: (kept) => {
      if (element.current) show(element.current, kept)
    },
    value: open,
    defaultValue: defaultOpen,
    report: (early) => {
      shown.current = early
      onOpenChange?.(early)
    },
  })

  return (
    <details
      {...details}
      ref={element}
      // A press before React hydrated changed `open` in the page: React would warn of that.
      suppressHydrationWarning
      className={className ? `sf-disclosure ${className}` : 'sf-disclosure'}
      data-marker={marker === 'end' ? 'end' : undefined}
      // Only at first when uncontrolled, so a render does not undo the visitor's press.
      open={open ?? defaultOpen}
      onToggle={(event) => {
        onToggle?.(event)
        const details = event.currentTarget
        const now = details.open
        // `toggle` comes after the change, also for one the script made or one reported early.
        if (now === shown.current) return
        shown.current = now
        if (repeated() === now) return
        onOpenChange?.(now)
        if (open === undefined) return
        // A parent that keeps its value gets it back once it has rendered its answer.
        setTimeout(() => {
          const kept = latest.current
          if (kept !== undefined) show(details, kept)
        })
      }}
    >
      <summary className="sf-disclosure__summary">
        {given(markerIcon) && (
          <span className="sf-disclosure__marker" aria-hidden="true">
            {markerIcon}
          </span>
        )}
        {given(summary) ? (
          <span className="sf-disclosure__content">{summary}</span>
        ) : (
          <Title className="sf-disclosure__title">
            {given(icon) && (
              <span className="sf-disclosure__icon" aria-hidden="true">
                {icon}
              </span>
            )}
            {title}
            {given(count) && (
              <>
                {' '}
                <Count className="sf-disclosure__count">{count}</Count>
              </>
            )}
          </Title>
        )}
      </summary>
      <div className="sf-disclosure__body">{children}</div>
    </details>
  )
}
