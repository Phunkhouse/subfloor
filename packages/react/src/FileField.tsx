'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/button.css'
import '@subfloor/core/styles/file.css'
import { createFileField } from '@subfloor/core'
import {
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react'
import { Field, type FieldProps } from './Field'

export interface FileFieldProps
  extends
    FieldProps,
    Omit<
      ComponentPropsWithRef<'input'>,
      | keyof FieldProps
      | 'type'
      | 'value'
      | 'defaultValue'
      | 'multiple'
      | 'children'
    > {
  /** The button's words. They are also part of the field's name. Default "Choose a file". */
  chooseLabel?: ReactNode
  /** The button's words once there is a file. Default "Change the file". */
  changeLabel?: ReactNode
  /** Beside the button while there is no file. Default "No file chosen". */
  emptyLabel?: ReactNode
  /** Your own drawing before the button's words, also once they change. Decorative: not read out. */
  icon?: ReactNode
  /** Before the button, such as the picture now chosen. Only shown: a press on it is the field's. */
  lead?: ReactNode
  /**
   * Called with the chosen file, or `null` when the user takes it away, also once for one chosen
   * before React hydrated. A form reset empties the field without a call, as with other fields.
   */
  onFileChange?: ((file: File | null) => void) | undefined
}

/**
 * One file (R-225): renders a native file input under the project's own words and hands it to
 * `createFileField`, which writes the chosen file's name. Native props and `ref` go to the `<input>`.
 */
export function FileField({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  chooseLabel = 'Choose a file',
  changeLabel = 'Change the file',
  emptyLabel = 'No file chosen',
  icon,
  lead,
  onFileChange,
  ...input
}: FileFieldProps) {
  const root = useRef<HTMLDivElement>(null)
  // The file last reported: a report only when it changes.
  const last = useRef<File | null>(null)
  const latest = useRef(onFileChange)
  useLayoutEffect(() => {
    latest.current = onFileChange
  })

  useLayoutEffect(() => {
    const field = root.current && createFileField(root.current)
    if (!field) return
    const report = () => {
      const now = field.file()
      if (now === last.current) return
      last.current = now
      latest.current?.(now)
    }
    // One chosen before React hydrated. Its own event may still follow: the same file, no report.
    report()
    field.input.addEventListener('change', report)
    // The next choice after a form reset counts from none.
    const reset = (event: Event) => {
      if (event.target !== field.input.form) return
      setTimeout(() => {
        if (!event.defaultPrevented) last.current = field.file()
      })
    }
    document.addEventListener('reset', reset)
    return () => {
      document.removeEventListener('reset', reset)
      field.input.removeEventListener('change', report)
      field.destroy()
    }
  }, [])

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      control={input}
    >
      {(attributes) => (
        <div ref={root} className="sf-file" data-sf-file="">
          <input {...input} {...attributes} type="file" />
          <div className="sf-file__shown">
            {lead ? <span className="sf-file__lead">{lead}</span> : null}
            <label className="sf-button" htmlFor={attributes.id}>
              <span className="sf-button__label">
                {icon ? (
                  <span className="sf-file__icon" aria-hidden="true">
                    {icon}
                  </span>
                ) : null}
                <span className="sf-file__choose">{chooseLabel}</span>
                <span className="sf-file__change">{changeLabel}</span>
              </span>
            </label>
            <span className="sf-file__words">
              {/* The core writes the name, perhaps before React hydrates (beside an Astro
                  FileField). An empty text, not no children: React then leaves it as it is. */}
              <span
                className="sf-file__name"
                role="status"
                suppressHydrationWarning
              >
                {''}
              </span>
              <span className="sf-file__empty" aria-hidden="true">
                {emptyLabel}
              </span>
            </span>
          </div>
        </div>
      )}
    </Field>
  )
}
