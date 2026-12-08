// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/tag.css'
import type { HTMLAttributes, ReactNode, Ref } from 'react'

/** The kit's tones; a project may name its own and colour it with `--sf-tag-tone` (R-119). */
export type TagTone = 'neutral' | 'attention' | 'problem' | 'done'

export interface TagProps extends HTMLAttributes<HTMLElement> {
  /** `neutral` by default. The words carry the meaning; the tone only tints (R-118). */
  tone?: TagTone | (string & {}) | undefined
  /** `filled` (a tint) by default; `outlined` is a line around the words (R-120). */
  variant?: 'filled' | 'outlined' | undefined
  /** A dot before the words: a state, as against a qualifier. Hidden from screen readers. */
  dot?: boolean | undefined
  /** Your own drawing before the words. An svg is sized to the text; size anything else yourself. Hidden from screen readers. */
  icon?: ReactNode
  /** The element: a `span` by default, or a `dd` in a definition list. */
  as?: 'span' | 'dd' | undefined
  /** The `span` or `dd`, such as to move focus to it. */
  ref?: Ref<HTMLElement> | undefined
}

/** A small label for a state or a qualifier next to a value (R-118 to R-120). CSS only. */
export function Tag({
  tone = 'neutral',
  variant = 'filled',
  dot = false,
  icon,
  as: Element = 'span',
  className,
  children,
  ...rest
}: TagProps) {
  return (
    <Element
      {...rest}
      className={className ? `sf-tag ${className}` : 'sf-tag'}
      data-tone={tone}
      data-variant={variant === 'filled' ? undefined : variant}
    >
      {dot && <span className="sf-tag__dot" aria-hidden="true" />}
      {icon !== undefined && icon !== null && icon !== false && icon !== '' && (
        <span className="sf-tag__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </Element>
  )
}
