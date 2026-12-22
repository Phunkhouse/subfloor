/**
 * Where a popover, a menu or the theme menu opens. In a file of its own, so that an ejected
 * ThemeMenu brings it without the Popover component (R-203). `Popover.tsx` exports it as well.
 */
export type PopoverPlacement =
  'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
