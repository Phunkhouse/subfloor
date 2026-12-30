# @subfloor/core

## 1.4.0

### Minor Changes

- 69b8e3b: `FileField` takes an `icon` (a prop in React, a slot in Astro, `.sf-file__icon` in plain HTML): your own drawing before the button's words, centred on them as in a `Button` (SUB-144). It stays when the words change once there is a file, and screen readers skip it. For this, both wordings now stand in one `.sf-button__label`, each in a plain `.sf-file__choose` or `.sf-file__change`; CSS of your own that needs both classes on one element must change. Plain HTML written for `1.3.0` still works.

### Patch Changes

- 04b1128: A `FileField` that shrinks to fit (`width: fit-content` on `.sf-file`, or a flex row around the field) is as wide as its button and words, not as the browser's default file input (SUB-145). Remove a width of your own on its input. Short words may then go below the button; `flex-basis: auto` on `.sf-file__words` keeps them beside it. A field that fills its place looks as before.

## 1.3.0

### Minor Changes

- e45291c: New component: `FileField`, for choosing one file (SUB-140). A native file input in the kit's field, under your own words (`chooseLabel`, `changeLabel`, `emptyLabel`), with the chosen file's name announced, a picture before the button (`lead`, in Astro a slot) and, in React, `onFileChange`. A press, the keyboard and a dropped file are the browser's own, and without JavaScript the browser's field stays. Plain HTML: `data-sf-file` on `.sf-file` with `initFileFields()`. Its box follows the new `--sf-file-*` tokens, its button the button tokens. Several files, upload progress and checks of the file are not part of it.

### Patch Changes

- e030201: A `short` `TextField` or `NumberField` in a flex row, or in another parent that shrinks to fit, takes only the width of its parts (`--sf-field-short-width`, the buttons, the gaps and the suffix), not the input's own default width (SUB-143). Remove a width of your own that worked around it; a row that relied on the extra room gets narrower.

## 1.2.0

### Minor Changes

- b134057: One size for a project's buttons and fields, by tokens (SUB-139): `--sf-button-height` and `--sf-button-font-size` for buttons, `--sf-field-height` for every field, and `--sf-field-label-font-size`, `--sf-field-label-weight` and `--sf-field-label-color` for the labels above fields. Unset, everything looks as before, except where your own CSS sets a field label's `font-size` without a line height: its line now follows that size. A height is never under `--sf-touch-target`; an icon-only button stays square, and a text button keeps the size of its sentence.
- 2c8f2ee: `Checkbox` and `Switch` take `indicator="end"` (`data-indicator="end"` on `.sf-choice` in plain HTML): the box or switch stands after its words, at the end of the row and level with their first line, with the hint and error under the words (SUB-141). Without it, nothing changes.
- 222660e: `NumberField` takes `buttons="beside"` (`data-buttons="beside"` on `.sf-number` in plain HTML): − and + stand left and right of the box, not inside it, and look like the kit's buttons, by the button tokens (SUB-135). `--sf-number-button-size` and `--sf-number-gap` set their size and the gap; with `short`, `--sf-field-short-width` is the number's width. A button drawn smaller than 44px keeps a press area of 44px where the gap has room for it. `buttons` alone stays as it is.

## 1.1.0

### Minor Changes

- fd6852a: An item of Astro's Menu takes `image`, the address of a decorative picture such as a flag, with or without a `description` (SUB-137). It stands before the words, or at the row's end with `imageAt="end"`. Plain HTML has the same with `<img class="sf-menu__image" alt="">` (`data-at="end"`). `--sf-menu-image-size` sets its size.
- 6c143d3: `MobileNav` takes your logo for its header, in place of the title, which still names the menu (SUB-138): the prop `logo` in React, the slot `logo` in Astro, `.sf-mobile-nav__logo` with `.sf-mobile-nav__name` in plain HTML. Screen readers skip the logo, so put no link in it. Astro's `MobileNav` now also passes on the dialog's `icon` slot.
- f1a9088: `Segmented` and `SegmentedLinks` take `wrap="words"` (`data-wrap="words"` in plain HTML): each choice is as wide as its own words, and those that do not fit go on the next line (SUB-136). `--sf-segmented-columns` still makes equal columns, such as one on a phone. `wrap` alone stays equal columns.

## 1.0.2

### Patch Changes

- af142b2: In Safari's engine, focus goes back to the button that opened a dialog also while the page is still loading a stylesheet (SUB-134). It was sometimes lost there on the first opening, and so was focus that `returnFocus` or an `sf:closed` listener moved. An ejected dialog needs ejecting again.

## 1.0.1

### Patch Changes

- 453e0f0: An iPhone no longer takes a NumberField for a verification code field (SUB-133). Safari does that for a text field whose `pattern` allows digits but no letters, and its keyboard then offered a saved code as the number. The script now takes the kit's `pattern` off when it starts, and checks the text itself as before; without JavaScript the `pattern` still stops text that is not a number. If your project removed the `pattern` itself, drop that. An ejected NumberField needs ejecting again.

## 1.0.0

### Major Changes

- The first stable version. Nothing public is removed or renamed since 0.34.0, so upgrading from it needs no change to your code. From now on a breaking change comes only in a new major version, with how to upgrade in this changelog: it covers the exports, props, classes, data attributes, events and `--sf-*` tokens.
  
  `^0.34.0` does not take this version, so name it: `pnpm up @subfloor/core@1.0.0` with `@subfloor/react@1.0.0` or `@subfloor/astro@1.0.0`. From an older version, read the entries in between, as minor versions before 1.0 could contain breaking changes.

### Patch Changes

- 131eac0: A dialog that is opened again starts at the top (SUB-132). Browsers keep the scroll position of a closed dialog, so a modal, sidepanel or sheet scrolled down before it closed opened with its first rows cut off, also with `keepMounted={false}`. A field marked with `data-autofocus` is still scrolled to. If your project did this itself, with a changing `key` or a scroll after opening, remove it. An ejected dialog needs ejecting again.

## 0.34.0

### Minor Changes

- 11b641b: A modal Dialog, sidepanel or sheet makes room for a phone's keyboard (SUB-130). iOS and Android lay it over the page, which covered fields low in the dialog and its buttons, with no way to scroll to them. Now the dialog keeps to the part of the page in view and scrolls the field being typed in into it. It moves together with the keyboard, without waiting for iOS to report it. While the keyboard is open the dialog has `data-keyboard="open"` (`"closing"` as it goes), with the heights out of view as `--sf-keyboard-top` and `--sf-keyboard-bottom`. It needs no change in a project; remove any handling of your own, or the dialog makes room twice.

## 0.33.3

### Patch Changes

- 847f200: The Calendar and the date field's calendar draw their days again only when they look different (SUB-123). A parent's unrelated React render, or an arrow key to a day already in view, now keeps the days as they are, and a choice draws them once.
- 55e93f5: An ejected copy can share a page with the installed component (SUB-125). `subfloor eject` gives every copy an attribute and numbered ids of its own, as NumberField's had since 0.33.1; before, both scripts acted on both, so a menu skipped items, events came twice and date fields were drawn twice. A copy made earlier needs ejecting again: see the consumer rules. The press on a text field's clear button is now marked as handled (`defaultPrevented`).
- e402298: An ejected dialog and an installed one share the page's scroll lock (SUB-131): the page is free to scroll once both are closed, in any order. Before, it stayed locked when the one opened first closed first. A copy made earlier needs ejecting again.

## 0.33.2

### Patch Changes

- 11eb516: DateField and TimeField keep what the user does, and their pickers keep up with the field (SUB-113):
  
  - In React, a date or time still being typed was dropped when its parent rendered, and the form then sent the old value. It now stays until the field is left.
  - A time set while the list is open brings its minute with it: with 14:37, choosing the hour 16 gives 16:37, not 16:35. A new `minuteStep` applies to the open list too.
  - An open calendar follows new `min` and `max`, and a field that becomes disabled or read-only takes no choice.
  - On a page left open over midnight, the calendars mark the new day, and Today no longer chooses a closed one.
  
  In Astro, a page change removed the picker from a React DateField, TimeField or Calendar in an island that stays on the page (`transition:persist`) when the page also had an Astro one (SUB-119). Only Astro's own are cleaned up now.
- 6af325f: A `ScrollRow` stays reachable by keyboard when its last control is disabled, and follows a choice that React sets in a controlled `RadioGroup` or `CheckboxGroup` with `scroll` (SUB-115). Calling `initScrollRows()` or `enhanceScrollRow()` again now follows a choice that a script made.
- 3c287b2: A Snackbar goes into the modal dialog opened last, whichever comes first in the HTML (SUB-114). Before, with two dialogs open, it could land in the one underneath, where its Undo could be seen but not pressed.

## 0.33.1

### Patch Changes

- 41a4a19: Calendar and DateField: showing December 9999, such as for a date that means "no end", no longer freezes the page (SUB-111, R-202). Several months at once end with it instead of showing its last day again.
- 41052f9: `subfloor eject theme-menu --adapter react`: the copy compiles in TypeScript as it is (SUB-117, R-203). Two types were missing from it, `ThemeChoice` and `PopoverPlacement`. Imports from `@subfloor/react` stay as they were. For a copy you already have, eject to a new folder and compare the two.
- 26483ff: NumberField keeps to its limits and its form (SUB-112):
  
  - A number out of range is no longer rounded into it when the field is left: 20.4 with `max` 20 and no decimals stayed on the page as a valid 20, and was sent.
  - New `min`, `max`, `step`, `locale`, `decimals`, messages, `disabled` and `error` apply to a mounted field at once. In React they were ignored until it was mounted again.
  - A form reset checks the number it puts back, so an old error no longer blocks the form.
  - Page Up and Page Down take a number out of range to the nearer end first (21 with `max` 20 gives 20, not 11).
  - Very large numbers no longer show as `NaN`, and very small steps such as `0.0000001` work.
  
  `subfloor eject number-field`: the copy has an attribute of its own, `data-sf-number-ejected`, so its script leaves the installed NumberFields alone (SUB-118). In a copy you already have, make that change by hand if both are on one page: see "Upgrading Subfloor" in the consumer rules.
- c535eb5: Calendar, DateField and TimeField respond faster (SUB-122): they reuse their date and time formats instead of making a new one for every day and hour. On a desktop, the next month of a two-month Calendar now takes about 0.6 ms instead of 5.3 ms, and a choice 1.1 ms instead of 5.2 ms. What they show is the same.
- efafa92: The rules for projects and the READMEs give an upgrade command that names the version (SUB-126). `pnpm up` without one stays in the range of `package.json`: before 1.0, `^0.33.0` does not take 0.34.0, and pnpm reports no error. Use `pnpm up @subfloor/core@<version> @subfloor/react@<version>`, or `@subfloor/astro`, with the packages your project has.

## 0.33.0

### Minor Changes

- 5e5608b: Fields: text can look smaller than 16px without iOS zooming in (SUB-110, R-201). Set the new token `--sf-field-font-aspect`, your font's x-height divided by its size (0.53 for Geist), beside a smaller `--sf-field-font-size`: typed fields, selects and a select's inside label keep a font size of 16px and draw smaller letters. Without the token nothing changes.

## 0.32.1

### Patch Changes

- c47e27d: Snackbar: its words and width stay until it has faded out (SUB-109, R-200). In React they went as it started to close, so an empty box faded. A new snackbar now also removes one that is still fading, such as the old one of a new `key`. `controller.message` is off the page once the snackbar starts to close.

## 0.32.0

### Minor Changes

- a118995: Select: a long option name no longer makes the open list wider than the screen (SUB-108, R-199). Where the browser can style the list, it is at most `--sf-select-list-max-width` wide (new token, 22rem by default, as a Popover) or as wide as the closed box, and longer names wrap, also one long word and a group's name. On wide screens names longer than 22rem now wrap too: raise the token to keep them on one line.

## 0.31.0

### Minor Changes

- a2ab982: Select: `inlineLabel` puts the label inside the box, before the value, for a filter in a bar, and `changedFrom` marks a value other than the default with the accent colour and a dot (SUB-106, R-193, R-194). Both work without a script and in every browser. New tokens: `--sf-select-label-color`, `--sf-select-label-gap`, `--sf-select-changed-color` and `--sf-select-changed-size`; on an `<option>` of your own, `data-default` marks the default.
- e5d8d33: Select: a picture before each option, also in the closed box (SUB-105, R-191, R-192). An option takes `mark` (a colour, drawn as a dot), and `icon` in React or `image` in Astro. The words line up, and browsers that cannot style the list show the words alone. New in `@subfloor/core`: `syncSelect(select)`, for scripts that change the chosen option, `canStyleSelect()`, and the tokens `--sf-select-mark-size`, `--sf-select-mark-gap` and `--sf-select-dot-size`.
- Select and Menu: a check mark before the words no longer indents them (R-195). In a Select's open list the chosen option has no check mark: it is bold, on the current tint, and each option's picture and words start exactly where the closed box's do. In a Menu the chosen item's check mark is at the end of its row.
- Menu and ThemeMenu: an item's words are centred on its icon by their capital letters, whatever the font; in Chromium they sat about a pixel too high (R-196). A Popover and a Menu now open on whole pixels. In plain HTML, put the words of an item with an icon in `.sf-menu__label`.
- Select and Button: words are centred on the picture or icon beside them by their capital letters too (R-197). A Select's words are in `.sf-select__words` where options have pictures: add it in plain HTML. In a Button the icon moves up by the new token `--sf-button-icon-shift`. **If your own CSS makes `.sf-button__label` a flex or grid box, set `--sf-button-icon-shift: 0px` there**, or remove that CSS.
- Every component is a whole number of pixels high at the default text size (SUB-107, R-198), so what follows it stays on whole pixels. Text that takes your page's line height keeps its proportion, rounded: each line changes by at most half a pixel. A dialog's title is 25px a line (was 25.2), an empty state's 23 (23.4), a tag 21 high (20.8), and a calendar's words under a day 16 (15.6). `--sf-title-line-height` is still 1.4, rounded, and a value of your own is used as you wrote it. New token `--sf-line-height-whole`, for your own text. **If your page's line height is a length, such as `24px`, a field's hint and error, a Note and a menu item's description now scale it to their size: write it as a number, such as `1.5`.**

### Patch Changes

- 8e6744a: Docs: `addTestStandIns()` leaves jsdom's own `matchMedia` in place (jsdom 31.1.0 and later). It answers for a window 1024px wide, so a query that the kit's stand-in never matched may match in your component tests.

## 0.30.1

### Patch Changes

- 03a501c: Calendar: a day with words is now named by what it shows first, then its date ("14, first, by 14:00, Monday, December 14, 2026"), so axe's Label in Name check (WCAG 2.5.3) passes; its number now comes first in the day's markup (SUB-103, R-189). And Tab reaches the chosen day when the value arrives after the Calendar has drawn, and the arrows go on from a day focused with `focus()` (SUB-104, R-190).
- 0dffade: Calendar: a tag cut by less than a pixel beside its number now goes above it too, instead of showing "…" (SUB-102, R-188). The check measures the words' own width against the room in the tag to the fraction of a pixel; before, whole-pixel widths and a pixel of slack let "dnes" pass as fitting and show "dn…". The same check decides when a word under a number is too wide for its day.

## 0.30.0

### Minor Changes

- fa3433d: Calendar: a delivery-day picker that reads clearly (SUB-101, R-188).
  
  - `--sf-calendar-day-border-color` and `--sf-calendar-day-bg` give the days that can be chosen an edge and a fill, so they read as buttons among closed days. Unset (transparent), nothing changes; not in forced colours.
  - With words on its days, a tag (`over`) that does not fit beside its number no longer ends in "…": every tag of the Calendar goes on a line of its own above its number, whole, and `note` keeps to one line. The numbers of a week stay lined up.
  - `note` wraps between words only, never inside one. Where a word is wider than its day, the Calendar shows the dot and the list under the days, as on a phone, so the word is whole there.
  - `today={false}` (`data-today="off"`) leaves out the Today button, where today is never a day to choose.
  - A `weeks` Calendar's title names the months shown ("prosinec 2026") where the language writes a short month as a number, as Czech and Slovak do; other languages keep the first and last day.

## 0.29.0

### Minor Changes

- 2c5b0e1: Button: a project's own words on hover and while pressed (SUB-100). `--sf-button-hover-color` and `--sf-button-pressed-color` for a secondary button, and `--sf-button-primary-hover-color`, `--sf-button-primary-pressed-color`, `--sf-button-quiet-hover-color`, `--sf-button-quiet-pressed-color`, `--sf-button-danger-hover-color` and `--sf-button-danger-pressed-color`, for a hover or pressed ground of another hue that needs other words to keep 4.5:1. Unset, the words keep their resting colour; unset pressed words are the hovered ones. `ButtonLook` follows its control; forced colours keep the system's. The words now fade with the ground.

## 0.28.0

### Minor Changes

- 0801749: Calendar: days with words, lined up (SUB-99). When any day in `days` has `over` or `note`, the Calendar is marked `data-words` and every day takes one shape: a larger box (`--sf-calendar-words-day-size`, `--sf-calendar-words-day-height`), the number at the top start (`--sf-calendar-words-number-size`), `over` as a tag beside it (`--sf-calendar-tag-bg`), `note` under it in two lines at most, then an ellipsis; the day's name keeps the words whole. Every number in a week is on one line and every week one height; today is an underline on the number. The words are 12px now (`--sf-calendar-word-size`, was 10px). Where a day is under 4rem wide (a phone), the Calendar is marked `data-narrow`: each day keeps its number and a dot for its words, and the words of the days shown are listed in full under the grid (`--sf-calendar-words-narrow-height`).
  
  Every weeks Calendar's title now uses short month names ("Dec 14, 2026 – Jan 2, 2027"), with words on its days or not, so that it keeps to one line; a test or snapshot of that title expects the short form. Apart from that title, a Calendar with no words looks as before.

## 0.27.0

### Minor Changes

- add33b0: Calendar: more than one month at once (SUB-97). `months={2}` (`data-months`, up to 3) shows that many months, each with its own title, side by side where there is room and under each other where not. One range, one `maxSpan` and one keyboard run across them: the arrow keys go from one month into the next, and Previous, Next, Page Up and Page Down move them all by a month. New token `--sf-calendar-month-gap`. Not with `weeks`; the date field keeps one month. A Calendar's column now shrinks with its container (`grid-template-columns: minmax(0, 1fr)`), which is what lets the months wrap; one month looks as before.
  
  Also, a range's first and last day are now round only where the range starts and ends, and square on the side where it goes on, so they join the days between (mirrored right to left; a range of one day stays round).
- d09962c: Calendar: leave out its chosen-days line and its Clear button (SUB-98). `status={false}` (`data-status="off"`) hides the line under the days that says what is chosen, and `clear={false}` (`data-clear="off"`) the Clear button, for a page that says the choice beside its own buttons and offers its own clear, as a picker's footer beside Apply does. The page then announces the choice in its own live region. The error under the days stays. Unset, nothing changes.

## 0.26.0

### Minor Changes

- 44d039d: Calendar: closed days and words on a day (SUB-95). A new `days` prop (`data-days` in plain HTML) tells of single days by date: `closed` days stay in view, muted and struck through, reachable by the arrows and read out, but cannot be chosen; `note` and `over` put a word or two under and above a day's number, as part of its name. A chosen day that is closed now is marked gone (a dashed edge, `labels.gone` in its name, a new label) and the form does not send it. New tokens `--sf-calendar-word-size`, `--sf-calendar-closed-color` and `--sf-calendar-gone-color`; new type `CalendarDay`. Without JavaScript a native date field cannot refuse one day, so check the day on the server.
- bf3be28: Calendar: a few weeks instead of a month, and fewer weekdays (SUB-95). `weeks` (`data-weeks`) shows that many weeks from the week of `min` or of today, with "Earlier weeks" and "Later weeks" buttons (new labels `previousWeeks` and `nextWeeks`) that move by as many weeks. `weekdays` (`data-weekdays`, 1 for Monday) shows only those columns; a day of another weekday cannot be chosen, and the arrow keys skip it.
- 83f26c4: Segmented and SegmentedLinks: a choice's count takes a tone and a solid look (SUB-96). New `countTone` (`attention`, `problem` or your own) and `countStrong` on an option or a link draw its count as a `Count` with that `tone` and `strong`, for example new orders waiting. Unset, the count stays neutral; in forced colours it stays the system's text on its background.

## 0.25.0

### Minor Changes

- 24c3047: A Disclosure's own marker and its hover fill (SUB-94). Your drawing, such as a line chevron drawn pointing down, goes in the `marker` slot (Astro) or `markerIcon` prop (React) in place of the kit's triangle: the kit hides it from screen readers, colours it with `--sf-disclosure-marker-color` and turns it (to the end of the line while closed before the title, down while open; with `marker="end"`, down while closed and up while open), with no turn under reduced motion. A new token, `--sf-disclosure-summary-hover-bg` (the hover colour by default), set to `transparent` leaves the summary unfilled under a mouse. Nothing changes until you use them.
- 7928abb: `Calendar` (SUB-88): a month of days on the page, for one day or, with `mode="range"`, a first and a last day, over native date fields that keep the values and are sent by forms. `maxSpan` limits a range's length, its ends are named and filled and the days between get a lighter fill (`--sf-calendar-range-bg`, `--sf-calendar-range-color`), and the range is read out in words. In the core: `createCalendar`, `initCalendars`, `destroyCalendars`, `CALENDAR_LABELS`. The month's styles moved from `date.css` to `calendar.css`, which `DateField` now loads too; a project that imports `date.css` by hand imports `calendar.css` as well.
- 4bb76ec: A text button's own underline (SUB-93): new tokens `--sf-button-text-decoration-color` and `--sf-button-text-decoration-thickness` (at rest) and `--sf-button-text-hover-decoration-color` and `--sf-button-text-hover-decoration-thickness` (on hover), all unset, so nothing changes until you set them. `transparent` at rest and `currentcolor` on hover shows the underline only on hover, to match a list of links drawn that way, such as a footer's; never in running text.

### Patch Changes

- ab64fde: Consumer rules (SUB-75): "Nothing yet" starts with the choice (one muted line with no box is a `Note`; a title, a picture or an action makes an `EmptyState`), and "Upgrading Subfloor" gains a step to compare these rules with the version you are leaving (`npm diff … consumer-rules.md`) and check your screens for every new or changed rule.

## 0.24.0

### Minor Changes

- 3a3b886: `Disclosure` takes `marker="end"` (plain HTML: `data-marker="end"` on the `<details>`): the marker sits at the end of the summary row and points down while closed and up while open, the title keeping the start of the row (SUB-82). The default, `start`, keeps it before the title. Drop any CSS of your own that moved or redrew the marker, such as a chevron at the row's end.
- 0634db9: A `Disclosure` can have your own summary (SUB-90): the `summary` slot in Astro or the `summary` prop in React replaces the title with your contents, such as a picture, a heading (class `sf-disclosure__title`), a date and a `ButtonLook`, in a row that wraps (`sf-disclosure__content` in plain HTML). The summary stays the one control, with the marker, the touch target and the focus ring; nothing inside it may be pressed or focused. A `ButtonLook` inside any `<summary>` now follows its hover and press, also in a `<details>` of your own. New token `--sf-disclosure-content-weight` (`400`) for the summary's plain words. In React, `DisclosureProps` takes either `title` (with `titleAs` and `count`) or `summary`. Replace a bare `<details>` strip of your own with it.
  
  Also fixed: a `ButtonLook` rendered in a Next.js server component no longer loads every component's CSS. It was built into `@subfloor/react`'s index instead of its own module, so the page loaded the index with all of them; now it brings only `button.css`.
- 344a840: `addTestStandIns()` in `@subfloor/core/testing` (SUB-86): call it in a jsdom test setup to add the browser APIs the kit calls that jsdom lacks (`matchMedia`, the dialog's `showModal`, `show`, `close` and `returnValue`, `ResizeObserver`, `checkVisibility`, `scrollIntoView`), in place of your own stand-ins. Where they exist (happy-dom, a browser) it adds nothing.
- 989fb97: An icon before the title (SUB-91): `Disclosure` (with a `title`) and the dialogs (`Dialog`, Modal, Sidepanel, Sheet) take an `icon` slot in Astro or an `icon` prop in React, your own drawing before the title, hidden from screen readers so the name stays the words, on the title's first line and in its colour (`sf-disclosure__icon`, `sf-dialog__icon` in plain HTML). New token `--sf-disclosure-title-color` (unset) for a Disclosure's summary words and marker, such as a muted "Delete…" line. Nothing changes until you use them.

### Patch Changes

- 3ebe035: Consumer rules (SUB-89): chips that are links or plain buttons, and a small uppercase label above a section, are a project's own, built from the kit's tokens; Subfloor's chips stay choices (`look="chips"`).

## 0.23.0

### Minor Changes

- ec446f9: A `Button` or `ButtonLink` with `aria-current` (any value but `false`) is filled like a chosen chip, whatever its variant, with hover and pressed stepping from that fill and the highlight colours in forced colours (SUB-85). Its colours are the new tokens `--sf-button-current-bg`, `--sf-button-current-color` and `--sf-button-current-border-color`, by default a chosen chip's, the edge following the fill. A project that sets `aria-current` on Buttons and fills them in its own CSS can drop that CSS; one that sets it without wanting the fill sees those Buttons filled after the upgrade.
- aa784fe: Quiet and danger buttons take their own hover and pressed colours (SUB-92): `--sf-button-quiet-hover-bg`, `--sf-button-quiet-hover-border-color`, `--sf-button-quiet-pressed-bg`, `--sf-button-danger-hover-bg`, `--sf-button-danger-hover-border-color` and `--sf-button-danger-pressed-bg`, and `--sf-button-danger-border-color` for a danger button's edge at rest. All are unset by default, so nothing changes until a project sets them. Drop any CSS of your own on `.sf-button[data-variant='quiet']` or `[data-variant='danger']` and its `:hover` and `:active` for these tokens.
- 3d3ed50: `Button`, `ButtonLink` and `ButtonLook` take `variant="text"` (plain HTML: `data-variant="text"`): underlined words in the colour and line height of the text around them, with the kit's focus ring, busy and disabled states and a touch target that does not push a sentence's lines apart: it reaches about 22 px above and below the words, over the lines next to them (SUB-83). New tokens `--sf-button-text-color`, `--sf-button-text-underline-offset` and `--sf-button-text-hover-color` (unset). `ButtonVariant` in `@subfloor/react` gains `'text'`; a Menu's or Popover's `triggerVariant` does not take it. A text button is never filled as the current item, and the types refuse it with `iconOnly`.
- f0dbbd4: `Menu` and `Popover` can draw their own button as a Button with `triggerVariant` (`primary`, `secondary`, `quiet` or `danger`) in React and Astro (SUB-84). The button then has the Button's look, focus ring, hover and pressed colours, with its words and caret inside `sf-button__label` (plain HTML: `class="sf-button" data-variant="…"` on the button); the caret still turns while open. Without it, the button is as before. The React `Menu` and `Popover` now bring `button.css` and `trigger.css` with them; plain HTML imports `@subfloor/core/styles/trigger.css` (or `components.css`) for the caret inside the label. Stop copying `sf-button` classes or `data-variant` onto `triggerProps` or `triggerClass`.

### Patch Changes

- 284373b: The consumer rules say how to tell tag tones apart when they look too alike (SUB-87): raise `--sf-tag-tint` once, on `:root`, and check each tone's words at 4.5:1 again in light and dark. The default stays 12%; the kit's own four tones still read at 22%.

## 0.22.0

### Minor Changes

- e003c7c: `RadioGroup` cards can put the radio in their top end corner with `indicator="corner"` (`data-indicator="corner"` in plain HTML), so the picture and words start at the card's edge (SUB-80). The default, `start`, keeps the radio before the words.

### Patch Changes

- The consumer rules say to use Astro 7.5.0 or later with `@subfloor/astro` (SUB-81): on Astro 7.4.x, a fresh install gets `@astrojs/vite-plugin-astro` 0.1.5, and `astro build` then fails on a page with a Subfloor component's script or a React island (withastro/astro#19028). A project that cannot move yet pins the plugin to 0.1.4 with a pnpm override until Astro fixes it. Nothing in the packages changed for it.
- 24e3832: A saved Segmented choice's own pair of colours (`--sf-segmented-saved-bg` and `--sf-segmented-saved-color`) now holds while it is also the chosen one, as a page starts (SUB-79). Before, its words kept the default text colour there, so a dark saved ground with light words showed dark on dark.

## 0.21.0

### Minor Changes

- ac1d4df: A banner tone's own pair of colours (SUB-71). `--sf-banner-bg` and `--sf-banner-color` set a Banner's ground and words exactly, in place of the mix of its tone and the text colour, as `--sf-tag-bg` and `--sf-tag-color` do for a Tag. Set them on a tone's `data-tone` (with `light-dark()` for dark) and check the pair at 4.5:1; the icon takes the words' colour and the bar keeps the tone's. Unset by default, so no banner changes. Never set `background` or `color` on `.sf-banner`.
- 9679a1a: A button's own hover and pressed colours (SUB-72). `--sf-button-hover-bg`, `--sf-button-hover-border-color` and `--sf-button-pressed-bg` set a secondary Button's, ButtonLink's and ButtonLook's ground and edge when hovered and pressed; `--sf-button-primary-hover-bg` and `--sf-button-primary-pressed-bg` set a primary one's, and its edge follows. Unset, they keep today's steps, and quiet and danger buttons always do. `--sf-button-pressed-scale` (default `1`, such as `0.97`) shrinks a pressed button, at once; a ButtonLook is not scaled. Set every state through tokens: never `background`, `border-color`, `scale` or `transform` on `.sf-button` or its `:hover` and `:active`, and check the words at 4.5:1 on your colours.

## 0.20.0

### Minor Changes

- 3ac7887: An icon-only Button's or ButtonLink's `badge` is now part of its name, after the `aria-label` ("Notices 3 new"), instead of its description: the kit sets `aria-labelledby` to the button itself and the badge, and gives the button an id if it has none. axe's label-in-name check (`label-content-name-mismatch`, WCAG 2.5.3) passes, and the count is heard once. Keep the count out of `aria-label`. A test that expected the count in the button's description finds it in the name.
- 3379979: A count and a mark on each Segmented choice (SUB-69). A `Segmented` option and a `SegmentedLinks` link take `count` (a `Count` after the label, part of the choice's name: "Open 5"), `countLabel` (what it counts, for screen readers only: "Open 5 positions") and `mark` (a CSS colour for a dot before the label, which screen readers skip and which takes the text's colour in forced colours). A row with them still starts at its current choice. In plain HTML: `<span class="sf-segmented__mark" aria-hidden="true" style="--sf-segmented-mark-color: …">` before the words and `<span class="sf-count sf-segmented__count" data-tone="neutral">` after them, inside the `.sf-segmented__item`. New tokens: `--sf-segmented-item-gap`, `--sf-segmented-mark-size`. React exports the `SegmentedExtras` type. `subfloor eject segmented` also copies the Count it now uses.
- 426d3ea: Segmented choices that wrap, and the saved value marked (SUB-70). `wrap` on `Segmented` and `SegmentedLinks` makes the choices equal columns over the whole width that wrap into rows instead of one row that scrolls, for up to about eight choices: as many as fit at `--sf-segmented-wrap-min-width` (`6rem`), or exactly `--sf-segmented-columns`, which a project may change in a media query. `current` on `Segmented` marks the value the page loaded with, such as a saved one, with `data-current` and a bar inside its bottom edge, apart from the chosen one; `currentLabel` adds words for screen readers only ("(saved)"), and `--sf-segmented-saved-bg` and `--sf-segmented-saved-color` give it a project's own pair. In plain HTML: `data-wrap` on the `.sf-segmented`, `data-current` on the saved `.sf-segmented__item` and `<span class="sf-segmented__current-label"> (saved)</span>` at the end of it. New tokens: `--sf-segmented-wrap-min-width`, `--sf-segmented-saved-bar-width`, `--sf-segmented-saved-bar-color`.

## 0.19.0

### Minor Changes

- 2f94e38: Chips (SUB-65). `RadioGroup` (one of many) and `CheckboxGroup` (several) take `look="chips"`: each option is a pill holding its native radio button or checkbox, filled and ticked when chosen, at least `--sf-touch-target` tall. A number on a chip is `count`, on a `RadioGroup` option or on a `Checkbox`: a `Count` inside the label, so part of the chip's name ("Bread 8"). The chips wrap; with `scroll`, they are one row that scrolls sideways (a ScrollRow), starts at the chosen chip and fades on a side with more. A chip never shows its `hint`, which is still read out. The keyboard, forms and use without JavaScript are the browser's. In plain HTML: `data-look="chips"` on the `.sf-choice-group`, the options in `.sf-choice-group__options` (also `sf-scroll-row` with `data-sf-scroll-row` for one row), and a `<span class="sf-count sf-choice__count" data-tone="neutral">` in a label. New tokens: `--sf-chip-height`, `--sf-chip-padding`, `--sf-chip-gap`, `--sf-chip-bg`, `--sf-chip-color`, `--sf-chip-border-width`, `--sf-chip-border-color`, `--sf-chip-checked-bg`, `--sf-chip-checked-color`, `--sf-chip-mark-size`, `--sf-chip-mark-gap`, `--sf-radius-chip`. React's `RadioGroupLook` adds `'chips'`. The core's `choice` module also exports `enhanceScrollRow` and `initScrollRows`, for an ejected copy. `subfloor eject choice` copies the Count and scroll row parts it now uses.
- 1616cab: Disclosure (SUB-66): a section that its summary shows or hides, on native `<details>` and `<summary>`, from React and Astro. `title`, `titleAs` (`span` by default, or `h2` to `h6`, inside the summary), `count` (a `Count`, part of the summary's name) and `name` (one open at a time); React adds `open`, `defaultOpen` and `onOpenChange`, and reports a press made before it hydrated. The kit's marker replaces the browser's: it points to the end of the line while closed and down while open, also right to left. The summary is at least `--sf-touch-target` tall, with a hover tint and a focus ring after keys only. It works without JavaScript. In plain HTML: `<details class="sf-disclosure">`, `<summary class="sf-disclosure__summary">` holding `.sf-disclosure__title` (with an optional `.sf-count.sf-disclosure__count`), then `.sf-disclosure__body`. New tokens: `--sf-disclosure-padding`, `--sf-disclosure-gap`, `--sf-disclosure-title-weight`, `--sf-disclosure-marker-size`, `--sf-disclosure-marker-color`, `--sf-disclosure-body-gap`, `--sf-disclosure-body-indent`, `--sf-radius-disclosure`. `subfloor eject disclosure` copies it.

## 0.18.0

### Minor Changes

- 8f492e7: Radio cards and tiles (SUB-64). `RadioGroup` takes `look="cards"` or `look="tiles"` (`list` by default, as before), and each option an optional `media`, your own picture, which screen readers skip: a prop in React, the slot `media-<value>` in Astro. Cards fill equal columns at least `--sf-radio-card-min-width` wide; the picture sits beside the words when a card's inside is at least 16rem wide, and above them when not. The whole card can be pressed, a link in its description opens, and the chosen card has a thicker edge besides its filled radio. Tiles are squares of `--sf-radio-tile-size` (never under `--sf-touch-target`) that show only their picture, with the name read out, or their name when they have none; the chosen tile has a ring. The focus ring is around the card or tile. In plain HTML: `data-look` on the `.sf-choice-group`, the options in `.sf-choice-group__options`, and a `<span class="sf-choice__media" aria-hidden="true">` first in an option. New tokens: `--sf-radio-card-min-width`, `--sf-radio-card-gap`, `--sf-radio-card-padding`, `--sf-radio-card-bg`, `--sf-radio-card-border-width`, `--sf-radio-card-border-color`, `--sf-radio-card-checked-border-color`, `--sf-radio-card-media-size`, `--sf-radio-card-media-gap`, `--sf-radius-radio-card`, `--sf-radio-tile-size`, `--sf-radio-tile-gap`, `--sf-radio-tile-bg`, `--sf-radio-tile-ring-color`, `--sf-radio-tile-ring-width`, `--sf-radio-tile-ring-gap`, `--sf-radio-tile-ring-gap-color` (the ground under the tiles, for the gap), `--sf-radius-radio-tile`. React exports the type `RadioGroupLook`.

### Patch Changes

- fc11e68: The React `Banner`, `Note`, `Tag`, `Count`, `EmptyState`, `Skeleton`, `SkeletonLine`, `SkeletonBox`, `ButtonLook` and `ButtonLink` take a `ref` by their types (SUB-77). React 19 already passed one on to their element, but their props refused it, so `<Banner ref={…}>` failed to typecheck. A `ButtonLink`'s `renderLink` gets the `ref` among its props (`ButtonLinkRenderProps`). The consumer rules say so (core).

## 0.17.0

### Minor Changes

- 7c65ec6: A count on the corner of an icon-only button (SUB-62). `Button` and `ButtonLink` with `iconOnly` take a `badge`: a prop in React (allowed only with `iconOnly`), a slot in Astro. Put a `Count` in it, such as `<Count tone="problem" strong label="new">{unread}</Count>`. Subfloor places it over the top end corner (the other corner in a right-to-left page) and rings it in the surface colour, without changing the button's size. Screen readers hear it after the button's name, as its description, so give the Count a `label`. In plain HTML it is `<span class="sf-button__badge" id="…">` after the button's content, with the button's `aria-describedby` pointing to it. New tokens: `--sf-button-badge-ring`, `--sf-button-badge-ring-width` and `--sf-button-badge-offset`. A project that positioned a Count on a button itself can drop that.

### Patch Changes

- d857cb2: `hidden` hides every component (SUB-74). A component whose root sets a display (Banner, Tag, Count, EmptyState, Button, the fields, Segmented, ScrollRow, Skeleton, Snackbar and the others) stayed visible with the `hidden` attribute, because its display beat the browser's own rule. Each component's CSS now hides it under `[hidden]`, except `hidden="until-found"`, so the browser can still find it. Drop any `[hidden] { display: none }` of your own for the kit's classes.
- 8909796: Focus goes back to a button in a scroll row (SUB-76). A dialog or menu opened by a press on a button inside a `ScrollRow` gave focus back to the row in Safari, which focuses a clicked button's nearest focusable ancestor (the row has `tabindex="-1"`). The kit now prefers the pressed button when the focused element contains it and the last input was a pointer; opened with the keyboard, the focused element is the opener as before. Drop any `returnFocus={() => trigger}` you added for this.

## 0.16.0

### Minor Changes

- d1739a1: EmptyState's inner gaps have tokens of their own (SUB-61): `--sf-empty-state-text-gap` between the title, the words and the action (`--sf-space-3`, as before) and `--sf-empty-state-action-gap` between the actions (`--sf-space-2`, as before). Tighten an empty state inside a card with them instead of `gap` on its parts or a `--sf-space-*` token, which also moves buttons and fields. A plain look without the box is `--sf-empty-state-border-width: 0`.
- a86446b: `--sf-button-quiet-bg` sets a quiet button's resting background (SUB-63), `transparent` by default as before. Its hover and pressed steps mix from it, so a quiet `Button`, `ButtonLink` or `ButtonLook` on a ground of its own still reacts. Set button colours with the `--sf-button-*` tokens, never `background` on `.sf-button`, which turns hover and pressed off.
- 0fda4b9: Tag and Count draw their edge inside the box (SUB-60). The edge seen in forced colours and on an outlined tag is now an outline inside the corners instead of a border around them, so it adds nothing to the size: a tag's size is its contents plus `--sf-tag-padding`, a count wider than one digit its digits plus `--sf-count-padding` on each side. **Upgrade:** tags and counts wider than one digit come out 2px smaller in each direction they grew. A project that took the edge out of its padding (`calc(… - 1px)`) puts that pixel back. No token, class or prop changes.
- 9ac4fbf: `@subfloor/core/testing` for component tests (SUB-67): `addTestStyles()` adds the rules that decide a button's name, outside a layer, because happy-dom ignores CSS inside `@layer` and named a Subfloor button by both its label and its busy words. Call it in your test setup file and drop any copy of the kit's CSS there.
- cec5602: A tone's own pair of colours for Tag and Count (SUB-59). `--sf-tag-bg` and `--sf-tag-color`, `--sf-count-bg` and `--sf-count-color`, and `--sf-count-strong-bg` and `--sf-count-strong-color` for a strong count, set a tone's ground and words exactly, in place of the mix of one tone colour. Unset by default, so nothing changes. Set them on your own `data-tone` instead of overriding `background` and `color` outside the kit's layer, and check the pair at 4.5:1 yourself.

## 0.15.0

### Minor Changes

- e779073: EmptyState (SUB-57): what a list or page says when it has nothing yet. An optional `title` (`titleAs` for a heading at your page's level, a `p` otherwise), the words, an optional `action` (a kit button or link) and an optional `art`, your own picture, hidden from screen readers. A dashed box aligned to the start by default, or one centred column with `align="center"`; the picture sits beside the words when the box has room and above them when not. CSS only, also as plain HTML (`sf-empty-state` with `__art`, `__text`, `__title`, `__body`, `__action` and `data-align`). New tokens: `--sf-empty-state-padding`, `--sf-empty-state-gap`, `--sf-empty-state-border-width`, `--sf-empty-state-border-style`, `--sf-empty-state-border-color`, `--sf-empty-state-background`, `--sf-radius-empty-state`, `--sf-empty-state-art-size`, `--sf-empty-state-title-font-size`, `--sf-empty-state-max-width`. `subfloor eject empty-state` copies it.

## 0.14.0

### Minor Changes

- e2ad7dc: Tag and Count (SUB-56). `Tag` is a small label for a state or a qualifier next to a value: `tone` `neutral`, `attention`, `problem` or `done` (Banner's words) tints it and colours its words, mixed toward the text colour so they read at 4.5:1; `dot` puts a dot before the words, `icon` your own drawing (both hidden from screen readers), `variant="outlined"` draws a line instead of a tint, and `as="dd"` makes it a definition. A project's own tone is its own word for `tone`, coloured with `--sf-tag-tone`. `Count` is the small number beside a heading, a nav item or a button, with digits all as wide and round for one digit: `tone` `neutral`, `attention` or `problem`, `strong` for a solid one, and `label` for words read after the number by screen readers only. CSS only, also as plain HTML (`sf-tag` with `__dot`, `__icon`, `data-tone` and `data-variant`; `sf-count` with `__label`, `data-tone` and `data-strong`). New tokens: `--sf-tag-tint`, `--sf-tag-ink`, `--sf-tag-padding`, `--sf-tag-gap`, `--sf-tag-font-size`, `--sf-tag-font-weight`, `--sf-radius-tag`, `--sf-count-size`, `--sf-count-padding`, `--sf-count-font-size`. `subfloor eject tag` and `subfloor eject count` copy them.

### Patch Changes

- e47fb33: Select shows the pointer (hand) cursor, like the kit's other controls, and so do the options of its open list that can be picked. A disabled select keeps `not-allowed`.

## 0.13.0

### Minor Changes

- 7484f83: Banner and Note (SUB-55). `Banner` is a notice above the content it is about: `tone` `neutral`, `attention`, `problem` or `done` (Snackbar's words) tints it and draws a bar on its starting edge, an optional `title` (`titleAs` for a heading) names it as a `group`, `icon` is your own drawing (hidden from screen readers) and `action` a kit button or link, which sits beside the words when there is room and under them when not. `Note` is the small line under or beside content, muted, or `tone="problem"` in the danger colour with the mark a field's error has; `size="inherit"` keeps the size around it. CSS only, also as plain HTML (`sf-banner` with `__main`, `__icon`, `__text`, `__title`, `__body`, `__action` and `data-tone`; `sf-note` with `data-tone` and `data-size`). New tokens: `--sf-color-attention`, `--sf-banner-tint`, `--sf-banner-accent-width`, `--sf-banner-padding`, `--sf-banner-gap`, `--sf-radius-banner`, `--sf-note-font-size`. `subfloor eject banner` and `subfloor eject note` copy them.

## 0.12.0

### Minor Changes

- 766cbe0: Skeleton: grey shapes where content will be while it loads (SUB-54). `Skeleton` is a busy region (`aria-busy`) with one hidden label for screen readers, "Loading…" unless you give your own words (`announce={false}` for a part inside another); `SkeletonLine` is one line of the text around it (`1lh`), `SkeletonBox` a block of the `width` and `height` you give (`round` for a circle or pill). The shapes are hidden from screen readers, pulse softly, stand still under reduced motion and stay visible in forced colours. CSS only, also as plain HTML (`sf-skeleton`, `sf-skeleton__label`, `sf-skeleton__line`, `sf-skeleton__box`, `data-shape="round"`). New tokens: `--sf-skeleton-color`, `--sf-skeleton-line`, `--sf-skeleton-duration`, `--sf-radius-skeleton`. `subfloor eject skeleton` copies it.

## 0.11.0

### Minor Changes

- bed86b6: ScrollRow: items in one row that scrolls sideways when it does not fit, with Segmented's fade on a side that has more (SUB-53). It starts at its current item (`aria-current`, `aria-pressed`, `aria-selected` or a checked input, on the item or its direct child) without moving the page, and follows that item when it changes, from React state or a router too, with nothing to call. A labelled row that scrolls with nothing focusable in it becomes a Tab stop; one with buttons or links never does, also in Firefox. Core: `enhanceScrollRow`, `initScrollRows`, `styles/scroll-row.css`, tokens `--sf-scroll-row-gap`, `--sf-scroll-row-fade` and `--sf-scroll-row-ring`; React `ScrollRow`; Astro `ScrollRow.astro`; `subfloor eject scroll-row`. Segmented now shares that code with it; its behaviour does not change.

### Patch Changes

- 6ee6c11: Segmented: in iOS Safari, pressing a choice shades the choice in its own shape, not in a circle. The radio button that covers the choice has no look of its own any more and takes the choice's corners (R-109).

## 0.10.0

### Minor Changes

- 633de60: Menu items take a `description`, a quieter line under their words (`.sf-menu__label` and `.sf-menu__description`, tokens `--sf-menu-description-color` and `--sf-menu-description-size`); the item's name, typeahead and default value stay its words. A Snackbar action can be disabled while its work runs (`action.disabled`, `setActionDisabled()` on the controller, and in React a change of `action.disabled`): it gets `aria-disabled`, keeps focus and ignores presses (SUB-26).
- edd078c: NumberField: a number with a decimal comma or dot, on a text input with a decimal keyboard rather than `type="number"` (decision 0022). It reads `,` or `.`, spaces, `-` or `−`, rounds and writes the number in its `locale` when left, marks text that is not a number or a number out of range invalid with its own message, and with `step` is a spinbutton (arrow keys, Page Up and Down, optional − and + buttons that do not take focus). Core: `createNumberField`, `initNumberFields`, `destroyNumberFields`, `parseNumber`, `formatNumber`, `decimalsOf`, `inputModeOf`, `NUMBER_PATTERN`, `styles/number.css`; React `NumberField` (`value` and `onValueChange` with numbers); Astro `NumberField.astro`; `subfloor eject number-field` (SUB-52).

## 0.9.0

### Minor Changes

- 3d3355c: New: `ButtonLook`, a Button's look without being one, for where a whole row or bar is the link or button and a button is only drawn inside it (SUB-51). React `ButtonLook`, Astro `ButtonLook.astro`, plain HTML `<span class="sf-button" data-look data-variant="…">` with the words in `.sf-button__label`. It takes every variant, `iconOnly` and an icon; it has no role, focus or tab stop of its own, and its hover and pressed colours follow the link or button around it.
- bbda6a7: Focus rings show after a key, not after a tap or click (SUB-50). iOS Safari and WebKit count a focus moved by script after a tap as `:focus-visible`, so rings showed for touch users on a dialog's first control when it opened, on the opener when it closed, and on a snackbar's close button after `then: 'stay'`. The core now keeps the last input on `<html>` as `data-sf-input` (`pointer` or `keyboard`; only navigation keys count, not typing in a text field), and the kit's parts show no ring after a press, the browser's own included. Text fields keep theirs. New exports: `trackInput()`, `lastInput()` and the type `InputKind`; dialogs, popovers, menus and the snackbar start the tracking. A project's own rings can follow the same attribute (see `consumer-rules.md`).

## 0.8.1

### Patch Changes

- f18e275: A dialog the user closes (×, Escape, a swipe) that the page then removes while it is still closing, as when a route follows `onOpenChange(false)`, no longer takes focus back to its opener from where the page has put it (SUB-48, found on `0.8.0`). Removing it ended the closing transition early, and the close finished as a normal one. It now follows the rule for a dialog removed while open: focus goes back only if it was lost, to React's `returnFocus` when set, else to the opener.

## 0.8.0

### Minor Changes

- a7502b8: A dialog removed while it is open, as when a route change unmounts a React panel, no longer takes focus back from where the page has already put it (SUB-48). It gives focus back only if focus was lost (nowhere, on the body, or still in the removed dialog): to React's `returnFocus` when set, else to the button that opened it. `sf:closed` is now also sent on removal while open, with reason `api` and `restoresFocus`; before, it was not sent then. The same for a sidepanel beside the page (`inlineAt`).

### Patch Changes

- 8b56301: Opening a modal, sidepanel, sheet or mobile nav on a phone no longer makes the page jump to the top and back for a moment in iOS Safari, or grow Safari's toolbar (SUB-49). The scroll lock now pins the body (`position: fixed`) only where the page has a classic scrollbar, to keep its track (desktop Windows and Linux). Elsewhere `overflow: hidden` on the root holds the page, its scroll position stays as it was, and a scroll made by script while it is locked is put back. `lockScroll()` also sets `overflow: hidden` on the root. No API changed.

## 0.7.0

### Minor Changes

- 61d653c: Dialogs: actions in the header, between the title and the close button (React `headerActions`, the Astro `header-actions` slot on Modal, Sidepanel and MobileNav, plain HTML `.sf-dialog__actions`), with `.sf-dialog__action` for icon buttons that look like the close button. A touch that starts on them never swipes a sheet. The title now takes the room left and wraps (SUB-46).
- 1cb399f: Mobile nav: `placement="top"`, a full-width sheet that unrolls from under the `<header>` around its toggle, with the bar left in view (a press on it closes the menu), and submenus as groups in `links` (`{ label, links }`) on native `<details>`. New parts `sf-mobile-nav__group`, `__summary` and `__sublist`, new tokens `--sf-mobile-nav-top` and `--sf-mobile-nav-indent`, and new React types `MobileNavGroup` and `MobileNavItem` (SUB-7).
- 4baee30: Sidepanel: `inlineAt` (`data-inline-at`), a media query where the sidepanel opens beside the page's content, as a non-modal dialog in its place in your layout, leaving the page usable; Escape and the close button close it, focus moves in, and goes back only if it was still in the panel. Elsewhere it opens in its `placement`, and it switches form while open when the window crosses the query. New: `data-mode`, the token `--sf-sidepanel-inline-shadow`, `restoresFocus` on `sf:closed`, and React's `SidepanelProps` (SUB-47).

### Patch Changes

- 5d19e89: `consumer-rules.md` and the README now give the settings for bundling Subfloor outside Next.js (SUB-41). The React components import their own CSS, which Node cannot load, so an Astro project with React islands needs `vite: { resolve: { noExternal: ['@subfloor/core', '@subfloor/react'] } }`, and Vitest needs `test: { server: { deps: { inline: [/@subfloor\//] } } }`. Without them, the build or the tests fail with `Unknown file extension ".css"`. No code changed.

## 0.6.0

### Minor Changes

- a69aba3: New token: `--sf-dialog-enter-from` sets where a centred modal comes from as it fades in, and goes to as it fades out (SUB-42). It is a transform, `translate(0, 0.5rem)` by default, so nothing changes; `none` makes it only fade, as a full-screen modal wants. Set it on the modal's own class, or on `:root` for every modal. Sidepanels and sheets keep their slide from the edge. A project that set `transform: none` on a modal for this can use the token instead.
- fd96e68: A snackbar's action can say what follows its press, with `then` (SUB-45). No breaking change: without it, the action and the snackbar stay, as before.
  
  - `then: 'stay'`: the action button goes, the snackbar stays, and focus moves to its close button. For an undo that says what it did: change the message in place, and the new words are announced.
  - `then: 'close'`: the snackbar closes, with the new close reason `action`, and focus goes back where it came from.
  
  React: `action={{ label, onClick, then: 'stay' }}`; plain script: `showSnackbar(text, { action: { …, then: 'stay' } })`. `SnackbarCloseReason` gains `action`.
- d4685bd: A `done` or `info` snackbar can now stay until it is closed: `timeout={Infinity}` in React and Astro, `{ timeout: Infinity }` in `showSnackbar` (SUB-43). It is still a polite status, not an alert, for users who need time (WCAG 2.2.1). Before, `Infinity` closed it at once, as `setTimeout` takes it for 0. A `timeout` of `0` or less now also keeps it, instead of closing it at once.

### Patch Changes

- 0bd0305: In a right-to-left part of a page built by Next.js, a Switch now slides, a Segmented row fades and the calendar's month arrows point the right-to-left way (SUB-38). Next.js's CSS build turned `:dir(rtl)` into a list of right-to-left languages, so `dir="rtl"` on a page in another language did not count.
  
  - Switch: the knob moves by `margin-inline-start` instead of `transform: translateX()`, so it follows the direction by itself. CSS that changed the knob's `transform` or its transition should change `margin-inline-start` instead.
  - DateField: the month arrows follow the `dir` its script sets on the calendar.
  - Segmented: its script sets `data-dir` (`ltr` or `rtl`) on the row, and the fade follows it; before the script runs, `:dir()` still counts outside Next.js.
  
  No token or API changed.
- f7cf026: A snackbar whose words change while it is open, such as an undo that says what it did, now announces the new words once (R-24, SUB-44). For `done` and `info`, screen readers hear a hidden copy of the message, which was filled once, just after the snackbar opened; it now follows the message. A problem snackbar already announced changes, as its message is its live region. No markup, token or API changed.

## 0.5.0

### Minor Changes

- a6f6642: New: the page can say where focus goes after a dialog closes (R-85, SUB-40). No breaking change; by default focus still goes back to the button that opened it.
  
  - Every dialog (Modal, Sidepanel, Sheet, Mobile nav) sends `sf:closed` once it has left the page and the page can take focus again, with `detail.reason` and `detail.opener`. Like `sf:open-change`, it does not bubble. Cancel it (`event.preventDefault()`) and focus what you want instead, for example a heading when the opener's card is gone. While a dialog is still closing, the page is inert and `focus()` there does nothing.
  - React: `returnFocus` on `Dialog`, `Modal` and `Sidepanel`, an element or a function called once it has closed. `null` keeps the default. It must take focus (a heading needs `tabindex="-1"`); if it does not, focus goes back to the opener. It is scrolled into view if need be.
  - `@subfloor/core` exports the type `ClosedDetail`.

### Patch Changes

- e6e4955: A dialog opened again right after it closed now stays open (SUB-39). When closing finished, the browser's own `close` event for it came a moment later; if the dialog had been opened again in between (for example a React `Modal` reopened through `open` straight after Escape, most often with reduced motion), that late event closed it again and reported `open: false` with reason `api`, while the parent's `open` stayed `true`. It is now ignored once the dialog is open again.
  
  The React adapter had a second gap: a parent that set `open` to `false` on Escape and to `true` again at once rendered `open` as `true` both times, so the adapter never noticed that the dialog had closed. It now compares `open` with the dialog after every render. A controlled dialog therefore always follows `open`: a parent that keeps `open` true and ignores `onOpenChange` now gets the dialog opened again, instead of a closed dialog with `open` still true. No markup, token or API changed.
- f5b580f: A menu no longer scrolls the page as it opens or as focus moves through its items (R-84, SUB-37). On a page with a fixed bar (`scroll-padding`, or `--sf-fixed-top`), Chromium scrolled the page when a menu's item came to rest under the bar's padding, for example a menu opened from a button in a sticky header; the menu moved with the page. Items are now focused without the browser's scroll, and only the menu scrolls itself to show an item that does not fit. A popover's button gets focus back the same way. No markup, token or API changed.

## 0.4.0

### Minor Changes

- 5c44bdb: Dialogs can now be kept open while their work runs, can leave out the close button, and can say where focus starts (R-81 to R-83, SUB-25). No breaking change.
  
  - `dismissible={false}` on `Modal`, `Sidepanel` and `Dialog` (React and Astro), or `data-dismiss="off"` on the `<dialog>`: Escape, the backdrop, the close button, `command="close"` buttons, a dialog form and swiping a sheet do nothing, and `onOpenChange` / `sf:open-change` are not called. A dialog the browser closes anyway (a second Escape in Chromium, a phone's back gesture) opens again. Close it from code, or through `open` in React, when the work is done. While blocked, the close button is marked `aria-disabled` and dimmed.
  - `closeButton={false}` leaves out the close button, for a confirm step with its own Cancel.
  - Focus starts on an element with `data-autofocus` when the dialog opens. Use it in React: React's `autoFocus` works only where the element was in the server's HTML. On an element React adds when the dialog opens, it runs while the dialog is still closed, and focus goes to the first control instead.
- 0c08169: New: `ThemeMenu`, the user's choice of light, dark or the device's theme (R-76 to R-80, decision 0020). No breaking change.
  
  - An icon button that opens a menu of the three choices. It shows the current choice's icon and marks it in the menu. React: `ThemeMenu` from `@subfloor/react`. Astro: `@subfloor/astro/ThemeMenu.astro`. Labels are props, English by default.
  - The choice is stored in `localStorage` (`sf-theme`, or your own key with `storageKey`) and set on `<html>` as `data-theme` and `color-scheme`, so the kit's colours follow it. "System" removes both the key and `data-theme`, and lets the device decide.
  - Put `themeScript()` from `@subfloor/core` first in `<head>`, so a stored choice applies before the page is drawn. In Next.js, also add `suppressHydrationWarning` to `<html>`.
  - `@subfloor/core` also exports `getThemeChoice`, `setThemeChoice`, `syncTheme` and the event `sf:theme-change`, for a settings row such as `Segmented` that stays in step with the menu and other tabs.
  - Menu items can now be `role="menuitemradio"` buttons with `aria-checked`, drawn with a check mark. Such a menu opens on its checked item.

## 0.3.1

### Patch Changes

- ca995c3: `Select` now opens the kit's list on phones too, wherever the browser supports `appearance: base-select` (Chrome 135+, including Android, and Safari 27+), instead of the phone's own picker (R-30). It is a popover below the select, or above it where there is no room. An option is highlighted on hover only where the device can hover. Firefox, and browsers without `base-select`, keep their own list or picker. No markup or token changed.
- fffefc6: `@subfloor/core` now includes `consumer-rules.md`, the rules for projects that use Subfloor, matching the installed version. Point to `node_modules/@subfloor/core/consumer-rules.md` from a project's `AGENTS.md` instead of pasting the rules. They also warn about a global reset such as `* { padding: 0; margin: 0 }` (the one `create-next-app` writes), which takes the padding off buttons and the margins that centre a dialog.

## 0.3.0

### Minor Changes

- 7e62750: **Breaking:** popovers are placed in another way, and two classes are gone (R-17, decision 0018). Popover, Menu, and the popovers of `DateField` and `TimeField` now open beside their button in every browser, also in a part of the page that runs the other way. In Firefox, a Popover or Menu there opened far from its button.
  
  To upgrade, check these in your own CSS and pages:
  
  - **The classes `sf-date__place` and `sf-time__place` are gone,** with the wrapper around the popover of `DateField` and `TimeField` that had them. Use `sf-date__popover` and `sf-time__popover`, which are on the popover itself.
  - **CSS that changes a popover's place:** set `inset` too. Popovers are placed with `anchor()` insets instead of `position-area` and a margin. The distance is still `--sf-popover-offset`.
  - **CSS that changes a popover's opening transition:** change its `animation` instead (`sf-popover-open`). Closing still uses transitions.
  - **`--sf-popover-max-height` must be a length.** With `none`, a panel can be cut off.
  - **"Start" and "end" follow the direction of the panel's own part of the page,** as they already did for `DateField` and `TimeField`. In a right-to-left part of a left-to-right page, `bottom-start` now lines up with the button's right edge. Pages that run one way throughout keep their start side.
  
  Also changed:
  
  - Where a panel fits beside neither end of its button, it goes to the middle of the screen. It could be cut off before.
  - A panel too tall for either side gets as tall as the larger room, above or below its button, and scrolls inside. The core's script measures that room as it opens, and as the page scrolls or changes size, and sets it as `--sf-popover-room` on the panel. Without the script, with anchor positioning, a panel is at most about half the screen tall, also where there is more room. Before, where only the room above was large enough, Chromium could open it below and cut it off, as that tries at most five fallback places and the kit had seven. The least height of 8rem is gone.
  - On a 320px screen without the height for it, the calendar of `DateField` scrolls inside. Beside a scrollbar that takes up room, its days are about 37px wide instead of 39px.

### Patch Changes

- 7e62750: Popover, Menu, and the popovers of `DateField` and `TimeField` no longer flicker as they open in Safari (R-20). WebKit played their opening twice, because of a bug with anchored popovers and `@starting-style`. They now open with the animation `sf-popover-open`, and still close with transitions. If your own CSS changes a popover's opening transition, change its `animation` instead. The duration and easing tokens are the same.

## 0.2.0

### Minor Changes

- b3a1946: **Breaking: `TextField` no longer has `type="time"`.** Use the new `TimeField`, with the same value (`14:30`). It has no native `step` in seconds: `minuteStep` sets the step of its list, in minutes (`step={900}` becomes `minuteStep={15}`). Any minute can still be typed, so check it on the server if it matters. Plain HTML can still use a native time field in the kit's look.

  `TimeField` is a time, typed or chosen from the kit's own hour and minute lists (R-70 to R-75, decision 0017).

  - The lists open in a popover, or on touch devices in a sheet, without the keyboard. An hour counts at once, a minute closes them. Times outside `min` and `max` cannot be chosen; a `min` after `max` goes over midnight.
  - The language of the page decides between 24 hours and AM and PM. The value is always text in 24 hours, such as `14:30`, never a `Date`. Where the language has AM and PM, a typed `2:30` alone is not guessed: the field asks for a clear time. Text that cannot be read stays, with an error, and the form is not sent until it is corrected.
  - A native time field keeps the value, so forms, reset, `required`, `min` and `max` work as usual, and it is what remains without JavaScript.
  - Props in React and Astro: those of the other fields, `min`, `max`, `minuteStep` (1 to 60, by default 5) and `labels`, to translate the kit's words. In React, use `onValueChange`.
  - Core: `createTimeField()` with `sync()` and `destroy()`, `initTimeFields()`, `destroyTimeFields()`, `TIME_FIELD_LABELS` and the types `TimeFieldLabels` and `TimeFieldController`. Styles: `@subfloor/core/styles/time.css`, with `field.css`, `popover.css` and `dialog.css`.
  - Markup: `data-sf-time`, `data-minute-step`, `data-labels` and `data-enhanced` (set by the script), and the parts `sf-time__*` and `sf-time-lists__*`. New tokens `--sf-time-lists-option-size`, `--sf-time-lists-rows`, `--sf-time-lists-padding`, `--sf-time-lists-selected-bg` and `--sf-time-lists-selected-color`.
  - `DateField` now shares its code with `TimeField`; its API and markup are the same. An ejected `DateField` also gets `picker-field.ts` and, in React, `usePickerField.ts`.
  - `subfloor eject time-field` (or `time`) copies it with the popover, dialog and field files that it uses.

### Patch Changes

- b3a1946: Keyboard focus in an open popover no longer scrolls the page behind it (R-15). `keepFocusClear()`, which `MobileNav` also turns on, could move the page when the focused control was in the area of a fixed bar, though a popover is above such bars. It was seen with the time field in WebKit; Popover, Menu and the date field's popover share the code.

## 0.1.0

First release. All `@subfloor/*` packages have the same version.

- The behaviour of all components, for React, Astro and plain HTML, without runtime dependencies.
- `base.css` (tokens and page-level rules), `styles/*.css` for each component, `components.css` with all of them, `tokens.css`, and `tailwind.css` for Tailwind v4.
- `--sf-*` tokens. The default colours follow the page's `color-scheme`. Without it, they stay light.
- `keepFocusClear()`: keeps the focused control clear of fixed bars.
- `subfloor eject <component>`: copies a component's source into a project.

Known limits are in the [specification](https://github.com/Phunkhouse/subfloor/blob/main/docs/SPEC.md). `TextField type="time"` uses the browser's own picker. It is planned to be replaced by a `TimeField`, which will be a breaking change.
