'use client'

// A group that scrolls is a ScrollRow too (decision 0006: each component brings its own styles).
import '@subfloor/core/styles/scroll-row.css'
import { enhanceScrollRow } from '@subfloor/core'
import type { ReactNode } from 'react'

/** How a group's options are drawn: RadioGroup takes all four, CheckboxGroup `list` and `chips`. */
export type ChoiceLook = 'list' | 'cards' | 'tiles' | 'chips'

/** Whether there is something to draw: not for nothing, `false` or `''`. */
export function given(node: ReactNode): boolean {
  return node !== null && node !== undefined && node !== false && node !== ''
}

/**
 * The options' box of a RadioGroup or CheckboxGroup: none for rows, as before; a box for cards,
 * tiles and chips; a ScrollRow's box for chips in one row (R-145). Not exported from the package.
 */
export function ChoiceOptions({
  look,
  scroll,
  children,
}: {
  look: ChoiceLook
  scroll: boolean
  children: ReactNode
}) {
  if (look === 'list') return <>{children}</>
  if (look !== 'chips' || !scroll)
    return <div className="sf-choice-group__options">{children}</div>
  return (
    <div
      ref={(element) => {
        if (element) enhanceScrollRow(element)
      }}
      className="sf-choice-group__options sf-scroll-row"
      data-sf-scroll-row=""
    >
      {children}
    </div>
  )
}
