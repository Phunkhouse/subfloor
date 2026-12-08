// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/banner.css'
import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'

export type BannerTone = 'neutral' | 'attention' | 'problem' | 'done'

export interface BannerProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'title'
> {
  /** `neutral` by default. The words carry the meaning; the tone only tints (R-115). */
  tone?: BannerTone | undefined
  /** A short title. It names the banner, which becomes a `group` unless you give a `role`. */
  title?: ReactNode
  /** The title's element: a `p` by default, or a heading at your page's level. */
  titleAs?: 'p' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | undefined
  /** Your own drawing, such as an svg. Hidden from screen readers. */
  icon?: ReactNode
  /** A kit button or link; it sits beside the words when there is room (R-116). */
  action?: ReactNode
  children?: ReactNode
}

/**
 * A notice above the content it is about (R-114 to R-116). Give an error that appears after an
 * action `role="alert"`. CSS only.
 */
export function Banner({
  tone = 'neutral',
  title,
  titleAs: Title = 'p',
  icon,
  action,
  role,
  className,
  children,
  ...rest
}: BannerProps) {
  const titleId = useId()
  const given = (node: ReactNode) =>
    node !== undefined && node !== null && node !== false && node !== ''
  const named = given(title)
  return (
    <div
      {...rest}
      role={role ?? (named ? 'group' : undefined)}
      aria-labelledby={
        named ? (rest['aria-labelledby'] ?? titleId) : rest['aria-labelledby']
      }
      className={className ? `sf-banner ${className}` : 'sf-banner'}
      data-tone={tone}
    >
      <div className="sf-banner__main">
        {given(icon) && (
          <span className="sf-banner__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <div className="sf-banner__text">
          {named && (
            <Title id={titleId} className="sf-banner__title">
              {title}
            </Title>
          )}
          {given(children) && <div className="sf-banner__body">{children}</div>}
        </div>
      </div>
      {given(action) && <div className="sf-banner__action">{action}</div>}
    </div>
  )
}
