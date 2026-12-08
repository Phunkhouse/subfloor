// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/count.css'
import type { ComponentPropsWithRef, ReactNode } from 'react'

export type CountTone = 'neutral' | 'attention' | 'problem'

export interface CountProps extends ComponentPropsWithRef<'span'> {
  /** `neutral` by default; a project may name its own and colour it with `--sf-count-tone`. */
  tone?: CountTone | (string & {}) | undefined
  /** Solid instead of a tint, to be seen on a button or a nav item. */
  strong?: boolean | undefined
  /** What it counts, read after the number by screen readers only ("accounts"). */
  label?: ReactNode
  /** The number, formatted as you want it shown ("99+"). */
  children?: ReactNode
}

/** The small number beside a heading, a nav item or a button (R-121). CSS only. */
export function Count({
  tone = 'neutral',
  strong = false,
  label,
  className,
  children,
  ...rest
}: CountProps) {
  return (
    <span
      {...rest}
      className={className ? `sf-count ${className}` : 'sf-count'}
      data-tone={tone}
      data-strong={strong ? '' : undefined}
    >
      {children}
      {label !== undefined && label !== null && label !== false && (
        <span className="sf-count__label"> {label}</span>
      )}
    </span>
  )
}
