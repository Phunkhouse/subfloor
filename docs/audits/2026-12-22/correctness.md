# Correctness audit: Subfloor

- Date: 2026-12-22
- Scope: Subfloor 0.33.0 working tree. Shared UI behavior, React and Astro integration, selected CI and release decisions.
- Audited project commit: 45585ff3b9231d1d1c3b944560289a7fee1a0426
- Toolkit commit: da1bdca0bc8f2547194056af1ac9ae996f2ac802
- Toolkit working tree: Modified only by untracked `.claude/`. No tracked changes to the skill, profiles, references, template or validator.
- Previous audit: None. No `docs/audits/`, context file, prior COR IDs or remediation rows existed at intake.
- Evidence sources and access limitations: Codex inspected source, requirements, decisions, consumer rules, tests and workflow files and ran isolated reproductions on 2026-12-22. Local results below cover the source snapshot. No production service, published artifact, live CI state or consumer project was inspected.

## Executive summary

A valid December 9999 date can freeze the entire page while the calendar draws. Fix the nonterminating loop first. The next risks are silent changes to form data. A React render can discard a date or time before the user commits it, and a quantity outside the allowed range can pass validation after rounding. All three reproduced in both Chromium and WebKit.

The audit confirmed 14 defects. The 111 selected repository tests passed. The reproductions exercise additional combinations of values, timing and state changes.

| Severity | Confirmed | Suspected |
| --- | ---: | ---: |
| Critical | 0 | 0 |
| High | 1 | 0 |
| Medium | 8 | 0 |
| Low | 5 | 0 |

## Release blockers

- **COR-001** warrants blocking the next release until rendering always terminates. The trigger is narrow, but a saved value can stall the entire page on every load. No evidence establishes how often consumers use that date.

## Coverage log

| Area or component | Coverage | Evidence or sampling method | Limitation or reason skipped |
| --- | --- | --- | --- |
| Baseline and assumptions | Reviewed | README, STATUS, SPEC, assumptions, runbook, decisions 0004, 0005, 0015–0017 and 0020–0023, consumer rules. Compared the working tree with 5e5608b and 45585ff. | Previous verification is stale for this tree. The register has no open assumptions. Device observations C-11 through C-16 remain bounded by the recorded devices and builds. |
| Number, date, time and Calendar | Reviewed | Core parsers, controllers, React hooks, Astro number markup, playground specs, unit tests and bounded browser probes for R-64–75, R-102–104 and selected R-173–190 cases. | Representative locale, form, keyboard and timing cases. No full locale or device matrix. |
| Overlays, buttons and navigation | Sampled | Dialog lifecycle, modal placement, Snackbar callbacks, scroll lock, menu selection, busy submissions and MobileNav link handling. Exercised two modal orders with real pointer hit testing. | No full router, gesture, animation or hydration suite. |
| Choices, Select and scrolling | Sampled | React RadioGroup and ScrollRow, checked state, focusability, observers, selected content copying and relevant browser specs. | Dynamic rows tested in Chromium only. No visual or contrast audit. |
| Persistence and delivery | Sampled | Theme key, storage failures, listener sharing, CI path filter, release checks, pack integrity, retry and tag logic. Local Git fixture and pure rules tests. | No deployed workflow, staging, publishing, npm requests or remote Git actions. |
| Unrelated presentation components and host systems | Skipped | Focus was behavior with state changes and wrong results. | Static styling including R-201 on-device zoom, other consumers, server validation and end-user data are outside the measured scope. |

### Snapshot and checks

The initial `git status --porcelain` was as follows.

```text
 M docs/STATUS.md
 M docs/runbook.md
?? apps/next-fixture/AGENTS.md
```

All three files were included. The two tracked edits record release and handoff information. The untracked file describes Next.js CLI reminders. None changes runtime code. To preserve the project's SSH-only remote policy, the disposable copy used `git archive HEAD`, the binary working-tree diff and the nonignored untracked files. It had no project Git metadata. The rename experiment used a separate synthetic repository inside that copy.

- Node 26.13.0 and pnpm 12.9.1. `pnpm install --offline --frozen-lockfile --ignore-scripts` succeeded in the copy, with zero downloads. `pnpm --filter @subfloor/core build` succeeded.
- `pnpm test --maxWorkers=1 packages/core/test/{numbers,dates,times,theme,scroll-lock}.test.ts` passed 59 tests. `pnpm test --maxWorkers=1 scripts/ci/changes.test.ts scripts/release/rules.test.ts` passed 52 tests.
- Temporary Playwright 1.66.1 scripts ran serially against local synthetic HTML and the built core, with browser network requests blocked. React cases used React 19.3.1 and the source adapters bundled with esbuild 0.28.2 in production mode. “Both engines” below means Chromium 161.0.8219.4 and Playwright WebKit 27.2. WebKit used a local bundle after its in-memory module import failed. The sandbox denied the initial Chromium launch, so the browser runs used approved execution outside it.
- Reproductions intercepted submission and read `FormData` locally. No real form was sent. The calendar probe stopped at the 66th button creation.
- At handoff, `git status --porcelain --untracked-files=all` differed from intake only by `?? docs/audits/2026-12-22/correctness.md`. A byte comparison against the disposable snapshot confirmed all three original working-tree files were unchanged. The toolkit's `scripts/check-report.sh` accepted the report.

## Findings

### COR-001: Rendering December 9999 never finishes

- Severity: High
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/calendar.ts:440-453,541-545`, `packages/core/src/dates.ts:48-57`, `packages/core/src/calendar-field.ts:384-386`, `packages/core/src/date-field.ts:39-51`
- Evidence: In both engines, mounting a Calendar around a native date input with value `9999-12-01` hit the test guard at button creation 66. The previous four buttons all had `data-day="9999-12-31"`. The inclusive loop advances with `addDays(day, 1)`, which clamps to the last day forever. The clamp is intentional and tested in `packages/core/test/dates.test.ts:50`. Disabling Next does not terminate the active loop.
- Impact: A valid upper-bound date, for example an expiry date representing an indefinite term, can stall the main thread on mount. DateField uses the same renderer when opening its picker. This is reachable without an invalid date or a large data set.
- Remediation: Iterate a bounded count of calendar days, or stop after processing the inclusive end on every branch, including omitted weekdays. Keep navigation clamping separate from iteration.
- Verification: Guard the number of iterations in a regression test. Mount December 9999, open a DateField there, and show it as the final panel of a multi-month view. Assert that rendering returns, the last day occurs once when shown and navigation back works. Include a hidden final weekday.

### COR-002: A React render discards a pending date or time edit

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/react/src/usePickerField.ts:34-36`, `packages/core/src/picker-field.ts:231-236,316-341,386-391`
- Evidence: In both engines, an uncontrolled en-GB DateField initially held 10 December 2026. Filling the visible text with `15/12/2026` and rendering the same tree with identical props before blur restored `10/12/2026`. TimeField similarly reverted `14:37` to `10:30`. After blur, the submitted entries were `2026-12-10` and `10:30`. Every render calls `sync()` while the native field still holds the previous value. The existing wrong-text tests render after a committed edit.
- Impact: An unrelated parent refresh while the user is typing can silently preserve the old appointment in an otherwise valid submission. This affects the commit-on-leave behavior of R-65 and R-71.
- Remediation: Track pending edits in the shared picker. Preserve them across synchronization when the backing value has not changed. Clear the draft on commit, a real external replacement or a successful reset.
- Verification: Rerender during partial and complete edits before Enter or blur. Verify text, native value, submitted data and a single change notification. Repeat with a real parent value change and a cancelled reset.

### COR-003: Rounding lets an invalid quantity pass on submission

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/number-field.ts:110-124,171-185`, `apps/playground/e2e/number-field.spec.ts:108-129`
- Evidence: In both engines, with min 0, max 20 and zero decimals, `20.4` was invalid while focused. Clicking Submit blurred the input, rewrote it to `20`, cleared the error and delivered `20` to the submit handler. The existing R-103 test uses a value that remains outside the range after formatting. R-103 and decision 0022 explicitly forbid silently pulling an entry into range.
- Impact: A user can submit a different quantity without seeing the validation error. Server-side range checks see only the replacement.
- Remediation: Check the parsed value against the limits before blur formatting and leave out-of-range entries untouched. Retain the rounding path for valid entries.
- Verification: Click Submit with `20.4` and `-0.4`, then repeat with Tab and Enter. Assert that neither invalid entry submits. Check that valid entries still round as specified.

### COR-004: NumberField keeps enforcing the original React limits

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/number-field.ts:75-92,110-124,161-168`, `packages/react/src/NumberField.tsx:111-130,152-157,193-202`
- Evidence: In both engines, changing a mounted React NumberField from max 20 to max 10 updated `data-max` to 10. After a fresh edit to 16, `aria-valuemax` remained 20, validation succeeded and the form delivered 16. The controller captures the limits, step, locale and precision at creation. Its React setup runs once. Even a new input event evaluates the old limits.
- Impact: A quantity picker can accept more than the newly available stock, or reject a value after a limit is relaxed. Consumers must still validate on the server.
- Remediation: Refresh the controller's configuration and derived validity, spinbutton attributes and controls when the rendered configuration changes. Preserve uncommitted text and avoid duplicate listeners.
- Verification: Lower and raise max without remounting. Verify validity immediately and after further edits, then change min and step and check both keyboard and button behavior.

### COR-005: An open time list loses a newly supplied minute

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/time-lists.ts:136-155,178-185,246-260`, `apps/playground/e2e/time-field.spec.ts:819-841`
- Evidence: Open at `12:30` with the default five-minute step. Set the native value to `14:37` and dispatch a bubbling input event. In both engines the text updated, but minute 37 was absent and no minute was selected. In Chromium, choosing hour 16 committed `16:35`. Reopening with `14:37` first yielded the correct `16:37`. Only `show()` creates options. The existing update test uses minute 45, already in the list.
- Impact: Editing the hour after a parent update changes the minute too, contrary to R-72. Closing immediately keeps the altered time.
- Remediation: Reconcile minute options when the selected minute or step changes, before recalculating usable hours. Preserve focus and the user's position in the lists.
- Verification: Repeat the scenario and assert one selected minute, 37, and a final value of `16:37`. Also change the step while open and check a limited hour.

### COR-006: Undo becomes unreachable when the top dialog comes first in HTML

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/snackbar.ts:97-117,132-140`, `apps/playground/e2e/snackbar.spec.ts:45-123`
- Evidence: Place sibling dialogs A and B in that order. Open B, then A with the core controllers and show a persistent Snackbar with an Undo action. Both engines appended the message to B. Focus on Undo failed, hit testing at its center reached A and a pointer click ran zero actions. With A opened first and B second the same action ran once. The host function chooses the last modal in document order. Single-dialog tests cannot distinguish these orders.
- Impact: A visible action can be inert during a confirmation flow. A timed Undo can expire before it becomes reachable. R-23 requires the topmost modal to host it.
- Remediation: Resolve the active modal by actual opening order, accounting for close, reopen and removal. Retain the existing move at the start of closing and support for native modal opens.
- Verification: Test both sibling orders with the Snackbar shown before and after the second open. Verify focus, hit testing and a single action. Close the top dialog and check the remaining host.

### COR-007: Reset restores the number but leaves its previous validation error

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/number-field.ts:110-154,171-185,234-244`
- Evidence: In both engines, a number input defaulted to 2 with max 20 and step 1. After entering 25, leaving it and calling `form.reset()`, the visible value was 2. After another task the range error was still active, validity was false and `aria-valuenow` was 25. Reset does not trigger the controller's input listener. The picker fields already handle this case in `packages/core/src/picker-field.ts:372-385`.
- Impact: The user can restore a valid form but remain unable to submit until editing the field again. Assistive technology receives the discarded value.
- Remediation: Refresh validity, accessible value and step buttons after a noncancelled reset of the owning form. Skip destroyed controllers and refresh the React change baseline without reporting an edit.
- Verification: Reset from invalid to valid, then from valid to an invalid default. Check actual submission, button availability, cancelled reset and a field associated through the form attribute.

### COR-008: An open date picker still accepts days excluded by updated limits

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/date-field.ts:39-52`, `packages/core/src/picker-field.ts:293-295,386-401`, `packages/core/src/calendar.ts:605-614`
- Evidence: In both engines, open on `2026-12-10` with min `2026-12-01`. Change min to `2026-12-15` while open. The 11th remained enabled. Clicking it set the native value to `2026-12-11`, which failed validation. The observer calls the optional picker update hook, but DateField only supplies show and focus. The click checks the outdated view.
- Impact: Changed availability can produce an invalid selection and a change event even though R-66 forbids the choice. Native validation still protects a normal submit.
- Remediation: Supply the date picker's update hook using the same view mapping as on open. Recheck the latest bounds and editability before accepting a choice.
- Verification: Tighten and relax both bounds with the picker open. Check pointer, keyboard, Today and Clear, focus retention and the absence of events for forbidden choices.

### COR-009: Disabling the last control makes a scrolling row unreachable by Tab

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/scroll-row.ts:24-49,64-81,92-124`
- Evidence: In Chromium, a named 200 px row with five fixed-width 100 px buttons initially had tabindex −1. Disabling every button without a resize left it at −1. Tab moved directly from the preceding to the following button. Changing only the row's accessible name triggered a refresh and Tab then reached the row. The focus check understands disabled controls, but the observer ignores that attribute.
- Impact: Keyboard users lose access to the offscreen part of a row while all actions are disabled, contrary to R-108.
- Remediation: Recompute the managed Tab stop when focusability changes, including disabled, href and tabindex changes. Exclude the component's own writes from feedback and respect a consumer-supplied tabindex.
- Verification: Disable and re-enable the last available control without resizing. Test Tab in both directions and arrow scrolling while no child takes focus.

### COR-010: Changing a controlled radio choice can leave the selected chip offscreen

- Severity: Low
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/react/src/RadioGroup.tsx:157-175`, `packages/react/src/ChoiceOptions.tsx:27-34`, `packages/core/src/scroll-row.ts:88-90,100-124`
- Evidence: In Chromium, a 200 px React RadioGroup with ten chips and scrolling changed from value 0 to 9 via props. The checked radio changed, yet scrollLeft stayed 0 and the chosen chip ended 373 px beyond the row. Dispatching change on that radio brought it fully into view. React sets the checked property silently. Reattaching the ref hits the already-enhanced guard. The React example in `apps/playground/e2e/scroll-row.spec.ts:198-221` changes an observed ARIA attribute.
- Impact: A parent can restore a filter that appears unselected until the user scrolls. R-107 and R-145 require following the new choice.
- Remediation: Give the shared row logic an idempotent refresh for silent checked-property changes and call it after controlled updates. Keep the existing protection for manual scrolling when the choice is unchanged.
- Verification: Switch the controlled value between opposite ends, then rerender unchanged after manual scrolling. Repeat right to left and with a checkbox group.

### COR-011: Today can choose a closed day after midnight

- Severity: Low
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/calendar.ts:348-375,597-602`, `packages/core/src/calendar-field.ts:282-289`
- Evidence: With a Chromium clock fixed at 23:59:58 UTC on 18 December 2026, mount a Calendar with the 19th closed. Advance to 00:00:02 on the 19th without another render. Today remained enabled with the 18th marked current. Clicking it wrote the 19th and produced “No longer available”. The handler checks yesterday's enabled state and then reads today's date. R-179 forbids this selection.
- Impact: A long-lived page can replace the prior choice with an unavailable day. The gone-day validity check still blocks ordinary submission.
- Remediation: Re-evaluate the current day against the latest view before choosing. Refresh the marker and availability on day rollover and when a suspended page resumes.
- Verification: Advance across local midnight in both directions of availability, including an omitted weekday. Check the marker, enabled state, value and event count without changing props.

### COR-012: Page Down can overshoot the nearest valid endpoint

- Severity: Low
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/numbers.ts:121-141`, `packages/core/src/number-field.ts:198-208`
- Evidence: With min 0, max 20 and step 1, Page Down from 21 yielded 11 in both engines. R-104 says a number already outside the range must first return to the nearest end regardless of direction. The code clamps only after ten steps. The existing `stepNumber` tests start far enough outside the range that post-step clamping masks this.
- Impact: Correcting a small overshoot by keyboard can unexpectedly reduce the quantity well below the limit.
- Remediation: Return the nearest bound for an already out-of-range finite value before computing the grid index. Keep empty and unreadable values distinct.
- Verification: Check Page Down from 21 and Page Up from −1 against 0–20, plus a single step on a grid whose last point differs from max.

### COR-013: Decimal shifting can produce NaN or erase a fine step

- Severity: Low
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/src/numbers.ts:66-99,132-141`
- Evidence: Both engines formatted the finite value `10000000000000000000` with two decimals in English as `NaN`. The shifted integer already serializes as `1e+21`, so adding another exponent creates invalid text. Node reproduced this even at `1e12` with nine decimals. At the small end, `decimalsOf(undefined, 1e-7)` returned 2 and `stepNumber(0, 1, {step: 1e-7})` returned 0. A step of `1e-6` worked. The precision helper counts digits only after a literal decimal point.
- Impact: A large amount can become unreadable or a fine-grained spinbutton can stop moving. The reproductions supply ordinary finite numbers to the API. They do not rely on typing exponent syntax into the field.
- Remediation: Normalize significand and exponent when shifting decimal places and deriving step precision. Avoid shifting numbers already at the required precision. Preserve half-away-from-zero behavior.
- Verification: Round-trip the examples through format and parse. Verify consecutive fine steps in both directions, `1.005` at two places and negative half cases.

### COR-014: A rename into docs can hide a source deletion from both CI checks

- Severity: Low
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `.github/workflows/ci.yml:40-45`, `.github/workflows/e2e.yml:45-50`, `scripts/ci/changes.mjs:16-46`
- Evidence: In a two-commit local Git 2.54.0 fixture, moving `packages/core/src/numbers.ts` unchanged to `docs/numbers.ts` gave R100. The workflows' three-dot `git diff --name-only` listed only the destination. Piping that list to the project's check and e2e filters produced `code=false` twice. With `--no-renames` both returned `code=true`. No live runner was used.
- Impact: With rename detection enabled, a PR consisting only of such moves can lose a required source file and still skip both validation paths. A normal deletion and a release invocation remain covered. This is a rare change shape.
- Remediation: Include `--no-renames` in both file-list producers so the source deletion also reaches the classifier.
- Verification: Exercise the complete Git-to-filter pipeline with moves across the exclusion boundary in both directions, a deletion, a docs-only rename and an empty diff.

## Cache and change-detection contract

| Consumer and dependencies | Required visible changes and permitted delay | No-op, time, concurrency and failure cases | Evidence or next check |
| --- | --- | --- | --- |
| Picker text, open lists, range bounds and day availability | Preserve edits through unchanged renders. Apply changed values and limits before accepting a choice. Use the actual local date on activation. | Native events, observer delivery and parent renders can interleave. A day changes without a DOM mutation. Invalid native state can still stop a normal submit. | COR-002, COR-004, COR-005, COR-008 and COR-011. The minute-list control worked after reopening. |
| Row selection, dimensions and focusable descendants | Follow a new choice and keep a named scrolling row keyboard-accessible. Leave a manually scrolled row alone on unchanged renders. | A property write need not dispatch change. A control can become disabled without changing width. | COR-009 and COR-010. Item resize and row-only resize have different paths. |
| Theme choice, storage key and subscribers | Apply the stored choice on initial script execution and follow relevant storage events. System removes the key. | Unknown values fall back to system. Storage errors leave the page usable. Multiple listeners for a key share one subscription with reference counting. No expiry contract. | `packages/core/src/theme.ts:36-111` and theme tests. Concurrent real-tab writes were not exercised. |
| CI paths and release artifacts | Each PR revision must include additions, modifications and removals. Each published package must match its packed artifact before tagging. | Path ordering is irrelevant to the filter. Empty input runs checks. A release bypasses exclusions. Missing versions retry, a mismatched artifact stops tags, and tags are pushed atomically. | COR-014, `scripts/release/release.mjs:47-69,120-157`, release rule tests. Live retry behavior remains unverified. |

No shared application cache, database, role-dependent result set or server refresh job was identified. The relevant state belongs to DOM instances, the document, browser storage or a specific CI revision. No billing or production workload inference was needed.

## Not verified

| Area | Why not verified | Evidence needed | How to get it |
| --- | --- | --- | --- |
| Full project and release matrix | The owner authorized targeted one-worker checks. No full verify, install, Next.js, Astro or E2E suite ran. | Independent results for this revision and regressions covering the reported cases. | Add focused regression cases in a separate fix and run project CI, including hydration, Strict Mode, Firefox and the mobile projects. |
| Devices and assistive technology | Desktop Playwright engines cannot establish behavior on supported phones or actual screen readers. | Real-device interaction, zoom, keyboard and announcement observations. | Repeat the affected scenarios with Safari and VoiceOver, including a supported older iOS version, and Android Chrome. |
| Production and release recovery | No live access was used. The runbook's staging retry is historical evidence. | Consumer prevalence of upper-bound dates, live CI Git configuration and release retry outcomes. | Inspect consumer fixtures, CI logs and existing owner-provided release evidence. No new release is required for this audit. |
| Cross-tab races and restoration | Storage tests use controlled substitutes. | Ordering after near-simultaneous writes, removal and page restoration. | Use two isolated same-origin pages with synthetic choices and compare storage, document state and menu marks after events settle. |

## Checks without findings

- The sampled date arithmetic, ordinary Czech and English number conversions, overnight time bounds, nested scroll lock and repeated release of a lock passed their existing unit cases. Tests for the head theme script, storage failures and shared listeners passed.
- The assumptions register leaves no open hypotheses. Decision 0021's conditional body pinning is present in the implementation. The general statement about no storage in `docs/SPEC.md:637` needs the browser-local preference exception already specified in R-77 and decision 0020. The code stores this choice as intended. No server persistence was found.
- Reviewed the busy-button guard for named and anonymous submitters, the MobileNav exclusions for modified clicks and downloads, disabled menu selection, and the Snackbar timeout pause and replacement logic. These were source checks only.
- In Chromium, shrinking only a 650 px row to 210 px left the current fixed-width item 290 px beyond the edge. Widening one item then brought it into view. R-48 explicitly covers item widths. Whether R-107 also requires automatic recentering on a container-only resize is ambiguous. This observation is excluded from the defect count.
- The release rules tests covered manifest agreement, package integrity comparison and tag handling. The workflow source gates staging on the required jobs. No publication or tag operation ran.

## Remediation log

Keep the findings as audited. Record later fixes, mitigations, acceptance or deferral here with verification evidence.

| Finding | Status (fixed in code, mitigated, accepted, deferred) | Change and date | Notes |
| --- | --- | --- | --- |
| COR-001 | Fixed in code | SUB-111 (R-202), 2026-12-22 | The month is drawn by counting its cells. Also fixed: several months starting in December 9999 repeated its last day, and January 0001 stood under the wrong weekdays when weeks start on another day than Monday. |
| COR-003 | Fixed in code | SUB-112 (R-103), 2026-12-22 | A number out of range is not rounded when the field is left. It is still written in the locale where that keeps the number (250000 as 250 000), so it is not left fully untouched as the remediation says. |
| COR-004 | Fixed in code | SUB-112 (R-204), 2026-12-22 | The core reads its settings each time and watches their attributes and the buttons. |
| COR-007 | Fixed in code | SUB-112 (R-204), 2026-12-22 | The core checks again after a reset of the owning form; React counts the next change from the number put back. |
| COR-012 | Fixed in code | SUB-112 (R-104), 2026-12-22 | The nearer end comes before any step. |
| COR-013 | Fixed in code | SUB-112 (R-102, R-104), 2026-12-22 | Decimals are counted and shifted by digits and exponent. A step's own decimals count up to 20. |
| COR-002 | Fixed in code | SUB-113 (R-207), 2026-12-22 | Partial, complete and emptied text through renders, blur, Enter and the parent's new value, in both fields. |
| COR-005 | Fixed in code | SUB-113 (R-208), 2026-12-22 | 14:37 set while open, then hour 16, gives 16:37; also another step and a limited hour. |
| COR-008 | Fixed in code | SUB-113 (R-208), 2026-12-22 | Limits tightened and relaxed while open; a read-only field takes no day. |
| COR-011 | Fixed in code | SUB-113 (R-209), 2026-12-22 | Over midnight both ways, a weekday that is not shown, and a computer that slept. |
| COR-006 | Fixed in code | SUB-114 (R-23), 2026-12-22 | The core records the opening order (D-64). Both orders, shown before and after the second opens, kit dialogs and plain `showModal()`, reopened, and three open: focus, one click, and the move as the top one closes. |
| COR-009 | Fixed in code | SUB-115 (R-108), 2026-12-22 | The last control disabled and enabled again, Tab both ways and the arrows; links without an address; a `tabindex` in the row or set on it later. Also fixed: a `fieldset` disabled around the row. |
| COR-010 | Fixed in code | SUB-115 (R-107, R-145), 2026-12-22 | Another `enhanceScrollRow` follows a new choice, and React calls it after every render. Both ends, a row scrolled by hand and rendered again, right to left, a checkbox group and a page's own inputs. |
| COR-014 | Fixed in code | SUB-116, 2026-12-23 | `--no-renames` in both workflows. `scripts/ci/workflows.test.ts` runs their own command in a small Git repository: moves both ways, a deletion, a rename within `docs/` and no change. |
