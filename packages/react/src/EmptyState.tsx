// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/empty-state.css'
import type { ComponentPropsWithRef, ReactNode } from 'react'

export interface EmptyStateProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'title'
> {
  /** A short title: what is missing ("No projects yet"). */
  title?: ReactNode
  /** The title's element: a `p` by default, or a heading at your page's level (D-29). */
  titleAs?: 'p' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | undefined
  /** A kit button or link: what to do about it. */
  action?: ReactNode
  /**
   * Your own picture before the words, hidden from screen readers. An svg or img is sized by
   * `--sf-empty-state-art-size`; size anything else yourself (R-123).
   */
  art?: ReactNode
  /** `start` by default; `center` puts everything in one centred column (R-123). */
  align?: 'start' | 'center' | undefined
  /** The words: why it is empty, or what will appear here. */
  children?: ReactNode
}

/** What a list or page says when it has nothing yet (R-122 to R-125). CSS only. */
export function EmptyState({
  title,
  titleAs: Title = 'p',
  action,
  art,
  align = 'start',
  className,
  children,
  ...rest
}: EmptyStateProps) {
  const given = (node: ReactNode) =>
    node !== undefined && node !== null && node !== false && node !== ''
  return (
    <div
      {...rest}
      className={className ? `sf-empty-state ${className}` : 'sf-empty-state'}
      data-align={align === 'start' ? undefined : align}
    >
      {given(art) && (
        <div className="sf-empty-state__art" aria-hidden="true">
          {art}
        </div>
      )}
      <div className="sf-empty-state__text">
        {given(title) && (
          <Title className="sf-empty-state__title">{title}</Title>
        )}
        {given(children) && (
          <div className="sf-empty-state__body">{children}</div>
        )}
        {given(action) && (
          <div className="sf-empty-state__action">{action}</div>
        )}
      </div>
    </div>
  )
}
