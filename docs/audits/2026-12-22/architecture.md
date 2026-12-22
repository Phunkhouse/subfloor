# Architecture audit: Subfloor

- Date: 2026-12-22
- Scope: Subfloor 0.33.0 workspace and local changes, including documentation, the SUB-111 work in progress, package outputs, consumers, and the delivery configuration.
- Audited project commit: 45585ff3b9231d1d1c3b944560289a7fee1a0426
- Toolkit commit: da1bdca0bc8f2547194056af1ac9ae996f2ac802
- Toolkit working tree: Modified by untracked `.claude/` only. No tracked changes.
- Previous audit: None for architecture. [Correctness, 2026-12-22](correctness.md) is related evidence. No earlier ARC IDs or `docs/audits/context.md` were present.
- Evidence sources and access limitations: Confirmed by Codex on 2026-12-22 through local source, decisions, manifests, tests and isolated builds. All observations below refer to that snapshot. Remediations are proposals. No deployed consumer, registry, release run or live service was inspected.

## Executive summary

Four integration failures were reproduced. Two occur when more than one component can act on the same DOM node. Another occurs when React changes the form structure while the core still operates on the original fields. The fourth prevents TypeScript consumers from building an ejected ThemeMenu.

Keep the shared core and the two adapters. Make the creator of each controller responsible for its lifetime, recreate a Calendar when its input structure changes, and compile the code delivered by the eject command. The first low-risk change is to repair the missing type dependencies in ARC-004. For the planned NumberField and picker work (SUB-112 and SUB-113), add the mixed-page cases in ARC-001 and ARC-003 before changing initialization.

| Severity | Confirmed | Suspected |
| --- | ---: | ---: |
| Critical | 0 | 0 |
| High | 0 | 0 |
| Medium | 4 | 0 |
| Low | 0 | 0 |

## Release blockers

- None established by this architecture review. The failures require particular combinations of adapters, source copies or changing modes, or opting into ThemeMenu source export. Their use in a release-critical consumer was not verified. This is separate from COR-001 in the [correctness report](correctness.md). Its local SUB-111 change passed five focused tests here. That evidence covers neither a published fix nor full release readiness.

## Coverage log

| Area or component | Coverage (reviewed, sampled, skipped) | Evidence or sampling method | Limitation or reason skipped |
| --- | --- | --- | --- |
| Requirements and constraints | Reviewed | README, SPEC, STATUS, assumptions, runbook, project and fixture instructions, consumer rules, decision index and records, especially 0004, 0006, 0015–0017 and 0020–0023 | Owner review of decisions 0001–0003 remains open per STATUS. No staffing or scale forecasts assumed. |
| Workspace dependencies | Reviewed | Manifests, public entries and TypeScript syntax scan of 33 core, 43 React and 41 Astro top-level source files, including Astro frontmatter and ordinary scripts | Static imports and re-exports only. Entirely type-only statements excluded. Mixed imports can include types. |
| Runtime ownership | Sampled | Traced DateField, NumberField and Calendar through markup, core, events, navigation and form submission. Inspected Dialog, Popover and theme contracts. | Selected for cross-framework lifecycle and state changes. Other components were not individually exercised. |
| Distribution | Reviewed | Core CSS build, React server index, exports, eject manifest, all 24 component groups for both adapters, relative imports and TypeScript compilation of React copies | Only the Astro NumberField copy was exercised in a browser. |
| Applications and delivery | Sampled | Playground, Next fixture, install smoke tests, Changesets, CI, Pages and release workflows, release rules and handoff | Local configuration only. No real staging, publishing, tagging or deployment. |
| Full platform matrix and downstream installations | Skipped | Focused checks below | Outside the approved targeted run. See Not verified. |

### Snapshot and verification

The initial Git status contained edits to `docs/STATUS.md` and `docs/runbook.md`, plus untracked `apps/next-fixture/AGENTS.md` and `docs/audits/2026-12-22/correctness.md`. The verification at `5e5608b` in STATUS was stale for this tree. During the audit, work on `fix/calendar-last-month` also changed STATUS and the correctness remediation log, modified `docs/SPEC.md`, `packages/core/src/calendar.ts` and `apps/playground/e2e/date-field.spec.ts`, and added `.changeset/calendar-last-month.md` and `packages/core/test/calendar.test.ts`. HEAD stayed unchanged. Those concurrent edits were preserved. The audit refreshed its snapshot and repeated the affected checks. The sole audit write in the source tree is this file.

- Used a disposable directory outside the repository. Exported HEAD with `git archive`, applied the binary diff and copied non-ignored untracked files. This avoided creating a remote or touching the source Git directory. Refreshed changed files from the working tree for SUB-111. Installed separate dependencies with Node 26.13.0 and pnpm 12.9.1. Strict offline installation lacked a cached tarball. The frozen, prefer-offline retry with install scripts disabled reported 550 reused and zero downloaded.
- `pnpm test --maxWorkers=1 packages/core/test/eject.test.ts packages/core/test/calendar.test.ts` passed 48/48. Both `pnpm --filter @subfloor/core build` and `pnpm --filter @subfloor/react build` passed. React's build warned that the bare invokers import was dropped. Its declaration augmentation remained in `dist/index.d.ts`.
- Generated both sets of copies via the CLI's exported `eject` function, with a separate directory per group. Ran TypeScript 6.0.3 against the React set, then with only ThemeMenu excluded. See ARC-004.
- Built four versions of a two-route static Astro 7.5.1 fixture using React 19.3.1, the workspace adapters, base CSS, ClientRouter and a persisted React island. Playwright 1.66.1 drove Chromium 161.0.8219.4 sequentially. Requests to a synthetic origin were fulfilled from the local build and all other requests blocked. Each variant below changed one thing relative to the reference.

| Variant | One ArrowUp from 2, step 1 | React date text fields before → after navigation | React Calendar after switching to range and choosing days |
| --- | --- | --- | --- |
| Reference with packaged Astro NumberField and DateField plus React DateField and Calendar | 3, one change | 1 → 0 | String, empty end |
| Add ejected Astro NumberField | 4, two changes on each field when tested separately | 1 → 0 | String, empty end |
| Remove Astro DateField | 3, one change | 1 → 1 | String, empty end |
| Key Calendar by mode | 3, one change | 1 → 0 | Range object, both fields populated |

## Architecture overview

| Component or boundary | Responsibility and data ownership | Dependencies or contracts | Evidence and limits |
| --- | --- | --- | --- |
| Consumer and browser | Consumer owns business values and submission. Native fields hold form data and validity. Browser provides dialog, popover and focus primitives. Theme preference can persist locally under `sf-theme`. | Names, values, events, CSS tokens, public data attributes and native fallbacks | `packages/core/consumer-rules.md`, SPEC R-64, R-77, R-176, decision 0020. No application database or hosted backend found. |
| @subfloor/core | Owns enhancement, controller state, keyboard behavior, validation helpers and CSS. | Dependency-free runtime, ESM and declarations, separate testing export, base and per-component CSS, eject CLI | `packages/core/src/ui.ts`, `scripts/build-css.mjs` in core, package exports. Controllers are shared only within one loaded module instance. |
| @subfloor/react | Renders native markup, reconciles React values with DOM edits and connects refs, hydration and effects to core controllers. | React and React DOM 19 peers, core and component styles. Public entry re-exports client components. | `packages/react/src/index.ts`, `usePickerField.ts`, `tsup.config.ts`, `scripts/server-index.mjs`, decision 0006. |
| @subfloor/astro | Ships Astro source. Emits markup and runs browser scripts on load and page swaps. | Astro peer >=5, core behavior and CSS. Can share a document and core instance with React. | `packages/astro/package.json`, DateField and NumberField scripts, mixed fixture. |
| Ejected source | A consumer maintains its own implementation after copying. | Explicit component file lists, localized imports, consumer build and document | `packages/core/bin/eject.mjs`. Version alignment of published packages cannot coordinate independent copies. |
| Playground and Next fixture | Static Astro demos and Playwright targets. Next.js 16.5.1 App Router exercises SSR, hydration and CSS delivery. | Workspace builds, CI and separate Pages deployment | `apps/playground`, `apps/next-fixture`, `.github/workflows/{e2e,pages}.yml`. The fixture is a test consumer. |
| Delivery | Three packages version together. Consumers install built core and React plus Astro source. | Fixed Changesets group, workspace core dependency, packed install checks, staged npm release, owner approval and tagging | `.changeset/config.json`, `scripts/release/release.mjs:47-157`, `.github/workflows/release.yml`, decision 0016. Actual service state unverified. |

### Decision context and accepted tradeoffs

- Decision 0004 intentionally keeps the global `sf:open-change` type narrow for existing dialog listeners. A temporary TypeScript consumer accepted `popover.hide('outside')` but gave TS2367 for the inferred listener's comparison with `'outside'`. The React adapter uses a specific detail type (`packages/react/src/Popover.tsx:98-107`). Preserve that compatibility choice. A typed subscription example would help vanilla consumers.
- Decision 0006 separates component CSS and React client boundaries. The built index has no client directive, as intended by `packages/react/scripts/server-index.mjs`. SPEC's Technical approach still describes one client module. Its Data and trust boundaries section also omits R-77's local preference exception. Confirm the wording with the owner before revising either statement. Neither discrepancy by itself demonstrates a runtime failure.
- The [correctness audit](correctness.md) already covers draft edits and stale constraints (COR-002, COR-004, COR-005, COR-008), selection visibility (COR-010) and modal ordering (COR-006). Keep those fixes in their existing workstreams. The issues below have independent reproductions and different triggers.

## Findings

### ARC-001: An ejected Astro NumberField also controls the installed component

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Priority: Next
- Previous finding: None
- Location: `packages/core/bin/eject.mjs:350-360,444-484`, `packages/astro/src/NumberField.astro:103,167-171`, `packages/core/src/number-field.ts:47-49,65-70,161-171,188-209,251-267`.
- Evidence: The CLI copies the behavior and redirects the adapter to that local module. Both Astro scripts scan the document for `[data-sf-number]`. Each module's WeakMap prevents repeated binding within that module only. With an unmodified copy beside the packaged field, one ArrowUp changed 2 to 4 and emitted two native change events on the targeted input. Both inputs reproduced it independently. Removing just the copy restored 3 and one event. Both implementations came from the same revision.
- Impact: An incremental move to customized source can silently double a quantity even in the untouched packaged field. This violates the one-step behavior of R-104 and decision 0022. Independent updates after eject are documented in `packages/core/consumer-rules.md`. Shared ownership of another instance is an additional effect.
- Remediation: Give the ejected Astro wrapper and its local initializer a matching, distinct discovery attribute. Leave the packaged selector and visual classes intact. Ensure each initializer and its swap cleanup cover only their own roots.
- Migration and risks: Schedule with the next NumberField integration change. First check CSS and consumer selectors that depend on the public data attribute. Document the copy-specific hook, preserve the installed API and provide a small manual diff for existing forks. An extra marker alone leaves the original broad selector active. Independent forks sharing a page need distinct hooks.
- Verification: Render both orders, test keyboard, stepper, reset and two page swaps. Assert one step, one event and no change to the sibling. Repeat with only the package and only the copy. Keep the unenhanced form usable.

### ARC-002: A React Calendar can change input shape without changing its controller

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Priority: Next
- Previous finding: None
- Location: `packages/react/src/Calendar.tsx:82-118,152-194,217-244,265-299`, `packages/react/src/usePickerField.ts:18-36`, `packages/core/src/calendar-field.ts:82-103,129-131,319-325,366-382`.
- Evidence: React's discriminated props promise a string for one day and a DayRange for two. The change listener captures the original mode in a mount-only effect. The core also retains the original inputs. Re-rendering a single Calendar for 10 December 2026 in range mode produced both named fields. Clicking the 11th and 12th returned two strings, ending with `"2026-12-12"` and FormData `from=2026-12-12&to=`. Adding only a mode-specific React key returned objects and populated both fields. The failure concerns new clicks, independent of how a changed default value should behave.
- Impact: A filter that switches from a day to a date range in place can submit an empty end and pass a value of the wrong type to its callback (R-173, R-176, decision 0023). The implementation comment assumes a fixed shape. No corresponding constraint was found in the public props.
- Remediation: Document `key={mode}` as the immediate workaround. Internally key the component that owns the controller and listener by normalized mode, keeping the public ref and typed overloads intact. Replacing just the inputs leaves both closures alive.
- Migration and risks: Schedule after choosing how a mode change handles focus and an uncontrolled selection. A remount resets local state. Preserve the existing no-remount path for ordinary value, limit and month changes. Ensure queued work from a previous mount cannot write to the new fields.
- Verification: Exercise both directions with and without a controlled value, including Strict Mode and hydration. Assert callback shape and count, both submitted names and values, reset, focus and exactly one active controller after each switch.

### ARC-003: Astro page cleanup dismantles a persisted React DateField

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Priority: Next
- Previous finding: None
- Location: `packages/astro/src/DateField.astro:63-85`, `packages/core/src/date-field.ts:54-73`, `packages/core/src/picker-field.ts:103-149,512-528`, `packages/react/src/DateField.tsx:68-93`, `packages/react/src/usePickerField.ts:18-36`.
- Evidence: Astro initializes marked fields but calls the global destroy function before a swap. The shared core tracks every controller of that kind, including React's explicit creations. React omits the discovery marker so its fields can hydrate safely. After a ClientRouter transition with `client:load transition:persist="main"`, the same island element and counter survived. The React `.sf-date__text` count fell from one to zero and stayed zero after another React render. The Astro sibling was enhanced again. Removing only the Astro date sibling preserved the React control. No ejected code was needed.
- Impact: Adding a sibling in Astro can remove the custom picker from a still-mounted React form after navigation (R-64, R-67, decision 0015). The native input remains. No loss of a saved value was demonstrated. The packed Astro check in `scripts/release/check-install.mjs:224-265` verifies a build with an island, without navigating a persisted form.
- Remediation: Let the Astro script track the controllers returned for its marked roots and destroy just those before the swap. Deduplicate repeated initialization, clear the collection on teardown and retain the explicit public destroy-all API for callers that own the full page.
- Migration and risks: Coordinate with the next picker change. Keep React's hydration protection and cleanup on unmount. Test removal of an open picker so the narrower cleanup cannot strand scroll locks or listeners. Check other controller families independently before applying the same change.
- Verification: Retain the two-route mixed fixture. After repeated forward and back navigation, verify island identity, value, custom text control, keyboard opening and a single callback. Also verify the old Astro controls are released, new ones work and a non-persisted React island cleans up.

### ARC-004: The React ThemeMenu copy is missing two type dependencies

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Priority: Now
- Previous finding: None
- Location: `packages/core/bin/eject.mjs:88-108,391-398,468-482`, `packages/react/src/ThemeMenu.tsx:8-15`, `packages/core/src/theme-menu.ts:1-8`, `packages/react/src/Popover.tsx:23-24`, `packages/core/test/eject.test.ts:91-163`, `scripts/release/check-install.mjs:107-118,205-213`.
- Evidence: The CLI rewrites every import from the core entry to one local component module. ThemeChoice comes from `theme.ts` through the public entry and is absent from the rewritten `./theme-menu` exports. PopoverPlacement comes from React's `./Popover`, omitted from the manifest. The included lowercase `popover.ts` is the core implementation. With a config extending `tsconfig.base.json`, JSX `react-jsx`, a CSS ambient declaration and the copied TS/TSX files, `pnpm exec tsc -p <copies-react> --pretty false` reported TS2305 for both types, TS1149 on this case-insensitive volume and a secondary TS7053. Excluding only ThemeMenu passed. All 43 existing eject tests passed. The release smoke check ejects DateField.
- Impact: A TypeScript consumer following the supported React ThemeMenu eject path cannot compile the untouched result. Import path existence checks can miss absent named exports and casing collisions. Packaged usage still builds.
- Remediation: Forward ThemeChoice from the copied theme-menu entry. Extract PopoverPlacement to a shared type-only file, include it in the appropriate copy manifests and preserve existing re-exports. Alternatively redirect only these type imports during eject if the source API must stay unchanged.
- Migration and risks: This is a bounded change with a repeatable compiler check and no required runtime change, hence Now. Keep existing import paths for package consumers. For customized copies, supply the type-only diff or eject to a fresh directory and compare before merging.
- Verification: Compile all 24 React groups with styling imports declared and casing checks enabled on both case-sensitive and case-insensitive volumes. Check ThemeMenu alone from a packed install, with no sibling directories or installed core types available to fill a missing import.

## Not verified

| Area | Why not verified | Evidence needed | How to get it |
| --- | --- | --- | --- |
| Real adoption of mixed pages and mode changes | Local fixtures establish the conditions only | Consumer routes using a persisted island, ejected sibling or dynamic Calendar mode | Inspect authorized consumer source and add the corresponding regression scenario there. |
| Other components, browsers and production framework builds | Targeted one-worker scope | Additional component ownership tests, WebKit and Firefox results, Next production and Strict Mode results | Run focused variants in the existing browser projects and Next fixture in an isolated CI job. |
| Packed and older-version combinations | Workspace builds and fresh source copies only | Compiled copies from tarballs on Linux and macOS, one older installed version with a new copy | Extend the temporary apps in the install check. Exercise mixed versions without publishing. |
| Overall release and deployed state | Full verify, full E2E, packed install, live CI, registry and Pages checks were outside this run | Results tied to the exact release revision | Review independent CI and package artifacts for that revision. No release action is needed to reproduce these findings. |

## Checks without findings

- The static scan found no package-local cycle in the examined imports. Neither adapter is imported by core. Core's manifest declares no runtime dependencies.
- The SUB-111 diff keeps the bounded month grid in the shared core. Its five targeted tests cover December 9999, several months, omitted weekdays, weeks and January 0001. The new browser case was inspected only.
- The core and React packages built in isolation from the source checkout. The 23-group TypeScript control passed. These checks do not establish end-to-end compatibility.

## Remediation log

Keep the findings as audited. Record later changes and their verification here.

| Finding | Status (fixed in code, mitigated, accepted, deferred) | Change and date | Notes |
| --- | --- | --- | --- |
| ARC-004 | Fixed in code | SUB-117 (R-203), 2026-12-22 | The theme menu's core module exports `ThemeChoice`, and `PopoverPlacement` has a file of its own that is copied. A test compiles the React copy of every component on its own. |
| ARC-001 | Fixed in code | SUB-118 (R-205), 2026-12-22 | The ejected NumberField has an attribute of its own, `data-sf-number-ejected`, in its markup and its script. Copies made before need the same change by hand (consumer rules). |
| ARC-003 | Fixed in code | SUB-119 (R-210), 2026-12-22 | DateField, TimeField and Calendar, with two routes and a persisted island. A probe of the other components in Chromium: a React Modal kept on the page no longer closes on Escape after a page change, as React's dialogs carry the marker that Astro's script looks for. Not fixed here. |
| ARC-002 | Fixed in code | SUB-120 (R-211), 2026-12-22 | The part of the React Calendar that holds the controller and listeners has the mode as its key. Both ways, controlled and not, in Strict Mode and hydrated; form fields, reset and focus in the Next.js fixture. |
