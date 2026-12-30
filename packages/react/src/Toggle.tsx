'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/field.css'
import '@subfloor/core/styles/choice.css'
import {
  useId,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithRef,
  type ReactNode,
  type RefObject,
} from 'react'
import { useEarlyChange } from './useEarlyChange'

/** The ids of a hint and an error, and the `aria-describedby` that ties them to their control. */
export function describe(
  id: string,
  hint: ReactNode,
  error: ReactNode,
  own?: string,
) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId, own].filter(Boolean).join(' ')
  return { hintId, errorId, describedBy: describedBy || undefined }
}

/** A hint and an error; also those of a group. */
export function Hint({
  id,
  children,
}: {
  id?: string | undefined
  children: ReactNode
}) {
  return children ? (
    <p className="sf-field__hint" id={id}>
      {children}
    </p>
  ) : null
}

export function ErrorText({
  id,
  children,
}: {
  id?: string | undefined
  children: ReactNode
}) {
  return children ? (
    <p className="sf-field__error" id={id} role="alert">
      {children}
    </p>
  ) : null
}

export interface ToggleOwnProps {
  /** Called with the new state, also once for a change made before React hydrated. */
  onCheckedChange?: ((checked: boolean) => void) | undefined
}

export interface ToggleRowProps {
  /** The control's name. */
  label: ReactNode
  /** A quiet line under the label. It is the control's description, and may contain links. */
  hint?: ReactNode
  /** What is wrong. While set, the control is `aria-invalid`, whatever you pass. */
  error?: ReactNode
  /** Classes for the row, for its place in a layout (`className` goes to the input). */
  fieldClassName?: string | undefined
  /** The control before the words (`start`, the default) or after them, at the row's `end`. */
  indicator?: 'start' | 'end' | undefined
}

export type ToggleInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'children' | keyof ToggleRowProps
> &
  ToggleOwnProps

/**
 * The native checkbox of Checkbox and Switch, in a row with its label, hint and error if it has a
 * label. Renders the @subfloor/core choice markup; not exported from the package.
 */
export function Toggle({
  label,
  hint,
  error,
  fieldClassName,
  indicator,
  onCheckedChange,
  role,
  inputRef,
  ref,
  className,
  onChange,
  ...input
}: Partial<ToggleRowProps> &
  ToggleInputProps & {
    role?: 'switch'
    /** The component's own ref to the input; the caller's `ref` gets it too. */
    inputRef?: RefObject<HTMLInputElement | null>
  }) {
  const autoId = useId()
  const id = input.id ?? `sf${autoId.replaceAll(':', '')}`
  const ownRef = useRef<HTMLInputElement>(null)
  const element = inputRef ?? ownRef
  useImperativeHandle(ref, () => element.current as HTMLInputElement, [element])
  const { hintId, errorId, describedBy } = describe(
    id,
    hint,
    error,
    input['aria-describedby'],
  )

  useEarlyChange<boolean>({
    read: () => element.current?.checked,
    write: (kept) => {
      if (element.current) element.current.checked = kept
    },
    value: input.checked,
    defaultValue: input.defaultChecked ?? false,
    report: onCheckedChange,
  })

  const control = (
    <input
      {...input}
      ref={element}
      id={id}
      type="checkbox"
      role={role}
      className={
        className ? `sf-choice__input ${className}` : 'sf-choice__input'
      }
      aria-describedby={describedBy}
      aria-invalid={error ? true : input['aria-invalid']}
      onChange={(event) => {
        onChange?.(event)
        onCheckedChange?.(event.target.checked)
      }}
    />
  )
  if (!label) return control
  return (
    <div
      className={fieldClassName ? `sf-choice ${fieldClassName}` : 'sf-choice'}
      data-indicator={indicator === 'end' ? 'end' : undefined}
    >
      {control}
      <label className="sf-choice__label" htmlFor={id}>
        {label}
      </label>
      <Hint id={hintId}>{hint}</Hint>
      <ErrorText id={errorId}>{error}</ErrorText>
    </div>
  )
}
