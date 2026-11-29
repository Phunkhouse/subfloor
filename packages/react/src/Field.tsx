'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/field.css'
import { useId, type ReactNode } from 'react'

/** What Select, TextField and TextArea share; everything else goes to the control itself. */
export interface FieldProps {
  /** The control's name. */
  label: ReactNode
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
  hint,
  error,
  fieldClassName,
  control,
  children,
}: FieldProps & {
  control: ControlProps
  children: (attributes: ControlProps & { id: string }) => ReactNode
}) {
  const autoId = useId()
  const id = control.id ?? `sf${autoId.replaceAll(':', '')}`
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId, control['aria-describedby']]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={fieldClassName ? `sf-field ${fieldClassName}` : 'sf-field'}>
      <label className="sf-field__label" htmlFor={id}>
        {label}
      </label>
      {hint ? (
        <p className="sf-field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      {children({
        id,
        className: control.className
          ? `sf-field__control ${control.className}`
          : 'sf-field__control',
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : control['aria-invalid'],
      })}
      {error ? (
        <p className="sf-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
