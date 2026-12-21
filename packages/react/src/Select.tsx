'use client'

// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/caret.css'
import '@subfloor/core/styles/select.css'
import { canStyleSelect, syncSelect } from '@subfloor/core'
import {
  createElement,
  useLayoutEffect,
  useSyncExternalStore,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { Field, type FieldProps } from './Field'
import { useFieldValue, type ValueChangeProps } from './useFieldValue'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean | undefined
  /** A CSS colour, drawn as a dot before the words. Decorative: the words must say it too. */
  mark?: string | undefined
  /**
   * A picture before the words instead: an `<img alt="">` or an `<svg>`. Decorative too. Shown
   * where the browser can style the list; elsewhere the option is its words alone.
   */
  icon?: ReactNode
}

const never = () => () => {}

function Mark({ mark, icon }: Pick<SelectOption, 'mark' | 'icon'>) {
  return (
    <span className="sf-select__mark" aria-hidden="true">
      {icon ??
        (mark && (
          <span
            className="sf-select__dot"
            style={{ '--sf-select-dot-color': mark } as CSSProperties}
          />
        ))}
    </span>
  )
}

/** `multiple` and `size` draw a list box, not a closed box with a caret. */
export interface SelectProps
  extends
    FieldProps,
    ValueChangeProps,
    Omit<
      ComponentPropsWithRef<'select'>,
      keyof FieldProps | 'multiple' | 'size'
    > {
  /** The options; or pass `<option>` and `<optgroup>` as children (after these, if both). */
  options?: readonly SelectOption[] | undefined
}

/**
 * A native `<select>` in the kit's look (decision 0007). Native props and `ref` go to the
 * `<select>`, so forms, form libraries and autofill work as usual.
 */
export function Select({
  label,
  hideLabel,
  hint,
  error,
  fieldClassName,
  options = [],
  children,
  onValueChange,
  ...select
}: SelectProps) {
  const changes = useFieldValue<HTMLSelectElement>({
    ref: select.ref,
    value: select.value,
    defaultValue: select.defaultValue,
    onChange: select.onChange,
    onValueChange,
  })
  // Words only in the server's HTML: older browsers drop anything else inside a select, and newer
  // ones fill the closed box before React hydrates; React would report either as a mismatch.
  const drawn = useSyncExternalStore(never, canStyleSelect, () => false)
  const pictures = drawn && options.some((option) => option.mark || option.icon)
  const element = changes.ref
  useLayoutEffect(() => {
    if (pictures && element.current) syncSelect(element.current)
  })
  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      fieldClassName={fieldClassName}
      control={select}
    >
      {(attributes) => (
        <div className="sf-select">
          <select
            {...select}
            {...attributes}
            {...changes}
            className={`sf-select__control ${attributes.className}`}
          >
            {pictures && (
              <button type="button">{createElement('selectedcontent')}</button>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {pictures && <Mark mark={option.mark} icon={option.icon} />}
                {option.label}
              </option>
            ))}
            {children}
          </select>
          <span className="sf-caret" aria-hidden="true" />
        </div>
      )}
    </Field>
  )
}
