import type { CSSProperties, ReactNode } from 'react'
import { Count, type CountTone } from './Count'
import { given } from './given'

/** What a Segmented option or a SegmentedLinks link may show besides its label (R-150, R-151). */
export interface SegmentedExtras {
  /** A number after the label, drawn as a `Count`; part of the choice's name ("Open 5"). */
  count?: ReactNode
  /** What the count counts, read after it by screen readers only ("positions"). */
  countLabel?: ReactNode
  /** The count's tone, as on `Count`: `neutral` by default, `attention`, `problem` or your own (R-181). */
  countTone?: CountTone | (string & {}) | undefined
  /** A solid count, to be seen at a glance, such as new orders waiting (R-181). */
  countStrong?: boolean | undefined
  /** A CSS colour for a dot before the label, such as a phase's colour. Screen readers skip it. */
  mark?: string | undefined
}

/** The inside of a choice: an optional dot, the label, an optional count. */
export function SegmentedContent({
  label,
  count,
  countLabel,
  countTone,
  countStrong,
  mark,
}: SegmentedExtras & { label: ReactNode }) {
  return (
    <>
      {mark !== undefined && mark !== '' && (
        <span
          className="sf-segmented__mark"
          aria-hidden="true"
          style={{ '--sf-segmented-mark-color': mark } as CSSProperties}
        />
      )}
      {label}
      {given(count) && (
        <>
          {' '}
          <Count
            className="sf-segmented__count"
            label={countLabel}
            tone={countTone}
            strong={countStrong}
          >
            {count}
          </Count>
        </>
      )}
    </>
  )
}
