'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/field.css'
import { useId, type ReactNode } from 'react'

/** What Select, TextField and TextArea share; everything else goes to the control itself. */
export interface FieldProps {
  /** The control's name. */
  label: ReactNode
  /**
   * Hides the label on screen; it is still the name. Only where its purpose is clear without it: a
   * placeholder does not replace a label, as it goes once there is text.
   */
  hideLabel?: boolean | undefined
  /** A quiet line under the label: what to enter, or why. */
  hint?: ReactNode
  /**
   * What is wrong. While set, the control is `aria-invalid`, whatever `aria-invalid` you pass. It
   * is an alert, for an error that appears later; one there at page load may not be announced,
   * but still describes the control.
   */
  error?: ReactNode
  /** Classes for the wrapper, for its place in a layout (`className` goes to the control). */
  fieldClassName?: string | undefined
}

interface ControlProps {
  id?: string | undefined
  className?: string | undefined
  'aria-describedby'?: string | undefined
  'aria-invalid'?:
    boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined
}

/**
 * The label, hint and error around a control, and the attributes that tie them to it (R-28).
 * Renders the @subfloor/core field markup; not exported from the package.
 */
export function Field({
  label,
  hideLabel = false,
  hint,
  error,
  fieldClassName,
  suffix,
  short = false,
  ownLabel = false,
  control,
  children,
}: FieldProps & {
  /** TextField's and NumberField's own. */
  suffix?: ReactNode
  short?: boolean | undefined
  /** The control draws the label itself (Select's `inlineLabel`). */
  ownLabel?: boolean | undefined
  control: ControlProps
  children: (attributes: ControlProps & { id: string }) => ReactNode
}) {
  const autoId = useId()
  const id = control.id ?? `sf${autoId.replaceAll(':', '')}`
  const hintId = hint ? `${id}-hint` : undefined
  const suffixId = suffix ? `${id}-suffix` : undefined
  const errorId = error ? `${id}-error` : undefined
  // In the order they are shown.
  const describedBy = [hintId, suffixId, errorId, control['aria-describedby']]
    .filter(Boolean)
    .join(' ')
  const controlNode = children({
    id,
    className: control.className
      ? `sf-field__control ${control.className}`
      : 'sf-field__control',
    'aria-describedby': describedBy || undefined,
    'aria-invalid': error ? true : control['aria-invalid'],
  })

  return (
    <div
      className={fieldClassName ? `sf-field ${fieldClassName}` : 'sf-field'}
      data-short={short ? '' : undefined}
    >
      {ownLabel ? null : (
        <label
          className="sf-field__label"
          htmlFor={id}
          data-hidden={hideLabel ? '' : undefined}
        >
          {label}
        </label>
      )}
      {hint ? (
        <p className="sf-field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      {suffix ? (
        <div className="sf-field__row">
          {controlNode}
          <span className="sf-field__suffix" id={suffixId}>
            {suffix}
          </span>
        </div>
      ) : (
        controlNode
      )}
      {error ? (
        <p className="sf-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
