// This component's styles (decision 0006); the project imports `@subfloor/core/base.css` once.
import '@subfloor/core/styles/skeleton.css'
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react'

export interface SkeletonProps extends ComponentPropsWithRef<'div'> {
  /** What a screen reader hears: "Loading…" unless you give your own words. */
  label?: string | undefined
  /**
   * `false` for a part inside another skeleton, or whose loading something else already says, so a
   * screen reader hears it once.
   */
  announce?: boolean | undefined
  children?: ReactNode
}

/**
 * Content that is still loading (R-110): a busy block around grey shapes where the content will be,
 * with one label for screen readers. Lay it out as the content will be laid out, keep real headings
 * outside it, and put the content in its place when it comes. CSS only.
 */
export function Skeleton({
  label = 'Loading…',
  announce = true,
  className,
  children,
  ...rest
}: SkeletonProps) {
  return (
    <div
      {...rest}
      aria-busy="true"
      className={className ? `sf-skeleton ${className}` : 'sf-skeleton'}
    >
      {announce && (
        <span className="sf-skeleton__label" role="status">
          {label}
        </span>
      )}
      {children}
    </div>
  )
}

/** A CSS length; a number is pixels. */
type Length = string | number

export interface SkeletonLineProps extends Omit<
  ComponentPropsWithRef<'span'>,
  'children'
> {
  /** Its length: 60% of the column unless you give one. */
  width?: Length | undefined
}

/**
 * One line of text still loading (R-111): as tall as a line of the text around it, so it takes a
 * heading's or small print's size from your CSS. Hidden from screen readers.
 */
export function SkeletonLine({
  width,
  className,
  style,
  ...rest
}: SkeletonLineProps) {
  return (
    <span
      {...rest}
      aria-hidden="true"
      className={
        className ? `sf-skeleton__line ${className}` : 'sf-skeleton__line'
      }
      style={width === undefined ? style : { ...style, width }}
    />
  )
}

export interface SkeletonBoxProps extends Omit<
  ComponentPropsWithRef<'span'>,
  'children'
> {
  /** All of its column unless you give one. */
  width?: Length | undefined
  /** `--sf-touch-target` (a control's height) unless you give one. */
  height?: Length | undefined
  /** A circle (give the same width and height) or a pill. */
  round?: boolean | undefined
}

/**
 * A control, tile, picture or card still loading (R-111): a block of the size you give. Hidden from
 * screen readers.
 */
export function SkeletonBox({
  width,
  height,
  round = false,
  className,
  style,
  ...rest
}: SkeletonBoxProps) {
  const size: CSSProperties = {}
  if (width !== undefined) size.width = width
  if (height !== undefined) size.height = height
  return (
    <span
      {...rest}
      aria-hidden="true"
      className={
        className ? `sf-skeleton__box ${className}` : 'sf-skeleton__box'
      }
      data-shape={round ? 'round' : undefined}
      style={
        width === undefined && height === undefined
          ? style
          : { ...style, ...size }
      }
    />
  )
}
