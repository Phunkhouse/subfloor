/**
 * @subfloor/core behaviours. No runtime dependencies.
 *
 * CSS: `@subfloor/core/tokens.css` (custom properties), `@subfloor/core/components.css`
 * (everything in `@layer subfloor`) and, for Tailwind v4, `@subfloor/core/tailwind.css`.
 */
export { lockScroll, isScrollLocked, type ReleaseOptions } from './scroll-lock'
export {
  createDialog,
  getDialog,
  initDialogs,
  destroyDialogs,
  type DialogController,
  type DialogCloseReason,
  type DialogState,
  type OpenChangeDetail,
  type ClosedDetail,
} from './dialog'
export {
  createMobileNav,
  initMobileNavs,
  destroyMobileNavs,
  type MobileNavController,
} from './mobile-nav'
export { keepFocusClear } from './focus-clearance'
export { trackInput, lastInput, type InputKind } from './input-modality'
export {
  createPopover,
  initPopovers,
  destroyPopovers,
  type PopoverController,
  type PopoverCloseReason,
  type PopoverState,
} from './popover'
export {
  createMenu,
  initMenus,
  destroyMenus,
  type MenuController,
  type MenuSelectDetail,
} from './menu'
export { enhanceSegmented, initSegmented } from './segmented'
export { enhanceScrollRow, initScrollRows } from './scroll-row'
export {
  createDateField,
  initDateFields,
  destroyDateFields,
  DATE_FIELD_LABELS,
  type DateFieldController,
  type DateFieldLabels,
} from './date-field'
export {
  createCalendar,
  initCalendars,
  destroyCalendars,
  CALENDAR_LABELS,
  type CalendarController,
  type CalendarDay,
  type CalendarLabels,
  type DayRange,
} from './calendar-field'
export {
  createTimeField,
  initTimeFields,
  destroyTimeFields,
  TIME_FIELD_LABELS,
  type TimeFieldController,
  type TimeFieldLabels,
} from './time-field'
export { canStyleSelect, syncSelect } from './select'
export { initClearButtons } from './clear-button'
export {
  createNumberField,
  initNumberFields,
  destroyNumberFields,
  type NumberFieldController,
} from './number-field'
export {
  createFileField,
  initFileFields,
  destroyFileFields,
  type FileFieldController,
} from './file-field'
export {
  parseNumber,
  formatNumber,
  decimalsOf,
  inputModeOf,
  NUMBER_PATTERN,
  type NumberFormat,
} from './numbers'
export { initChoices, setIndeterminate } from './choice'
export { initButtons, setButtonBusy, BUSY_ON_SUBMIT_TIMEOUT } from './button'
export {
  showSnackbar,
  createSnackbar,
  initSnackbars,
  snackbarElement,
  SNACKBAR_TIMEOUT,
  type SnackbarController,
  type SnackbarOptions,
  type SnackbarAction,
  type SnackbarTone,
  type SnackbarCloseReason,
  type SnackbarCloseDetail,
} from './snackbar'
export {
  getThemeChoice,
  setThemeChoice,
  syncTheme,
  themeScript,
  isThemeChoice,
  THEME_CHOICES,
  THEME_STORAGE_KEY,
  type ThemeChoice,
  type ThemeChangeDetail,
} from './theme'
export {
  createThemeMenu,
  initThemeMenus,
  destroyThemeMenus,
  type ThemeMenuController,
} from './theme-menu'
