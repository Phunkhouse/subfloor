// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/note.css'
import type { HTMLAttributes } from 'react'

export interface NoteProps extends HTMLAttributes<HTMLParagraphElement> {
  /** `muted` by default; `problem` is an error, with a mark so it is not colour alone. */
  tone?: 'muted' | 'problem' | undefined
  /** `small` by default (a field hint's size); `inherit` keeps the size around it. */
  size?: 'small' | 'inherit' | undefined
}

/**
 * The small line under or beside content: a hint, a footnote, an error outside a form field
 * (R-117). Give an error that appears after an action `role="alert"`. CSS only.
 */
export function Note({
  tone = 'muted',
  size = 'small',
  className,
  ...rest
}: NoteProps) {
  return (
    <p
      {...rest}
      className={className ? `sf-note ${className}` : 'sf-note'}
      data-tone={tone === 'muted' ? undefined : tone}
      data-size={size === 'small' ? undefined : size}
    />
  )
}
