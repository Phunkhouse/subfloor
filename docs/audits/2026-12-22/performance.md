# Performance audit: Subfloor

- Date: 2026-12-22
- Scope: Subfloor 0.33.0 workspace on the SUB-111 branch. Browser interactions in core and React, Astro production assets, static delivery and build automation.
- Audited project commit: 9de2c6dfefdd1b658abe81efd03cb6efc2a2cce9
- Toolkit commit: da1bdca0bc8f2547194056af1ac9ae996f2ac802
- Toolkit working tree: Modified by untracked `.claude/` only. No tracked changes.
- Previous audit: None for performance. No PERF IDs or `docs/audits/context.md` found. Related [correctness](correctness.md) and [architecture](architecture.md) reports reviewed.
- Evidence sources and access limitations: Confirmed by Codex on 2026-12-22 through workspace inspection, production builds and local Chromium measurements. The only audit write is this report. Initial untracked files were `apps/next-fixture/AGENTS.md` and the security report in this directory. No field telemetry, device traces, consumer traffic volumes or billing records. Measurements apply to this snapshot. Recommendations are proposals.

## Executive summary

A controlled two-month range selection took a median **22.8 ms** of local browser work in the uninstrumented build. A single trusted click regenerated 186–248 day buttons for 62 visible days. The two main costs compound. Multiple updates rebuild the same view, and each rebuild constructs date formatters for individual cells.

Start with bounded formatter reuse. In a separate instrumented comparison, the median for the same selection went from **24.6 to 5.5 ms** with the same number of grid replacements. The experiment ran only in the browser. No optimization has shipped from this audit. Then remove redundant draws while preserving native form state, keyboard focus and accessibility. An independent Astro build test also showed styles crossing route boundaries.

| Severity | Confirmed | Suspected |
| --- | ---: | ---: |
| Critical | 0 | 0 |
| High | 0 | 0 |
| Medium | 2 | 0 |
| Low | 2 | 0 |

## Release blockers

- None established. The reviewed requirements specify behavior and CSS isolation. No numeric interaction or payload budget was found. No field regression or quota conflict was established. [COR-001](correctness.md#cor-001-rendering-december-9999-never-finishes) has a bounded loop on this branch and passed its focused tests. Public release status of that change was not verified.

## Coverage log

| Area or component | Coverage (reviewed, sampled, skipped) | Evidence or sampling method | Limitation or reason skipped |
| --- | --- | --- | --- |
| Product load and requirements | Reviewed | README, STATUS, SPEC R-68, R-72, R-107, R-173–176, R-179, R-185–186 and R-202, decisions 0006, 0015, 0017 and 0023 | The two-month desktop range is a documented consumer need. Three months is the supported maximum. Actual session mix unknown. |
| Calendar and form fields | Reviewed | Traced controls, native inputs, React effects, observers, view updates, focus and formatting. Six built fixture routes, synthetic replay and trusted input cross-check. | One desktop browser, locale and viewport. No screen-reader, mobile or full hydration matrix. |
| ScrollRow and pickers | Sampled | 24 choices, DateField and TimeField open, counts of option lists and observations | No long sessions, touch scrolling or retained-heap analysis. |
| CSS and script delivery | Sampled | Four actual playground routes, plus four small production build configurations. Inspected emitted HTML, assets and imports. | Local file sizes, no live CDN timing, Next build or installed tarball test. |
| Background and build work | Reviewed | Manifests, pnpm scripts, Pages, CI, E2E, manual release and review triggers | Configured counts only. No billable work or external monitoring initiated. |
| Back end, queues, database and shared caches | Skipped | Static Pages output and browser packages. Next App Router is an integration fixture. | No project-operated runtime service for those layers. Consumer infrastructure is out of scope. |

## Findings

### PERF-001: The calendar constructs a date formatter for each number and accessible name

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Priority: Now
- Previous finding: None
- Location: `packages/core/src/dates.ts:113-145`, `packages/core/src/calendar.ts:402-435,459-467,493-503,530-538`, `packages/core/src/times.ts:54-87`, `packages/core/src/time-lists.ts:246-255`.
- Evidence: **Measured and code-proven.** A plain 31-day grid requests one title, 14 weekday strings and two formats per day, totaling 77 constructions. Two months on ArrowRight took 154 constructions with only five distinct argument sets. A controlled selection took 620 with six sets in the paired sample. The existing `monthNumbers` map caches a language property only. TimeField similarly constructed the same formatter 24 times per open. The paired comparison below isolated reuse while keeping DOM work constant.
- Impact: Even correctly requested redraws pay this cost. It affects localized keyboard navigation, selecting a range, opening a DateField and showing delivery notes. Absolute field timings remain unknown. The largest measured benefit was in the calendar.
- Remediation: Reuse the finite set of formats for the active locale, initially within a render or via a small bounded cache in core. Key by language and effective format, including UTC, calendar and numbering-system choices. Preserve fallback for invalid locales. Avoid retaining arbitrary language strings indefinitely. Reuse the time formatter within a list fill too.
- Priority rationale: The experiment isolates a substantial cost without changing component APIs or event ordering. This is the smallest first step.
- Verification: Repeat the comparison with the actual implementation and no proxy. Check date text, range formatting, hour names, RTL, numbering systems, language changes and fallback. Count real constructors and retained cache entries. Keep R-68 and R-174 accessible names intact.

### PERF-002: React synchronization rebuilds an unchanged Calendar multiple times

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Priority: Next
- Previous finding: None
- Location: `packages/react/src/usePickerField.ts:19-36`, `packages/react/src/Calendar.tsx:195-244,246-289`, `packages/core/src/calendar-field.ts:253-289,316-339,366-386`, `packages/core/src/calendar.ts:673-703`.
- Evidence: **Measured and code-proven.** Initialization calls show and sync. React also syncs after render and in a mount microtask. The core observes native attributes and relevant root changes. Each sync invokes month.update, which calls move and render even for equivalent views. On two months, mount replaced eight grids. An unrelated parent counter update replaced four grids and 124 buttons while names and values stayed unchanged. A sibling-local update replaced zero. A real controlled selection replaced six to eight grids. This occurs with a stable mode and the same component identity, independently of ARC-002.
- Impact: Parent updates in forms repeat formatting, DOM construction and layout. The median for the unchanged two-month parent case was 11.2 ms against 0.45 ms for the sibling control. The control includes less React reconciliation, so the difference cannot all be attributed to the grid. The playground itself renders three Calendars under one stateful parent (`apps/playground/src/components/ReactCalendarDemo.tsx:5-43`).
- Remediation: Separate value, validity and status reconciliation from repainting the grid. Compare effective render inputs per controller before replacing cells. Reuse parsed day metadata while the raw attribute is unchanged. Remove the second initial paint where the first is sufficient. Keep explicit repair, reset and pre-hydration handling. Do not remove all observers or rely on React always mutating attributes.
- Priority rationale: Schedule after formatter reuse. The remaining duplicate DOM work is measurable but coordination with controlled fields, disabled state and hydration needs regression coverage.
- Verification: Require zero grid replacements on an unchanged, healthy view. Verify a real selection, parent rejection, external value, limit or locale change, removed day metadata, form reset, midnight and Strict Mode. Validate callback counts, focus, native submission and live-region output. Track redraw count per distinct visible state, including intentional repairs.

### PERF-003: Moving focus within a visible month replaces its entire grid

- Severity: Low
- Confidence: High
- Status: Confirmed
- Priority: Next
- Previous finding: None
- Location: `packages/core/src/calendar.ts:548-584,625-669`, `packages/core/src/date-field.ts:40-52`.
- Evidence: **Measured and code-proven.** The key handler calls move, which always calls render. Even with stable selection and unchanged month titles, one left arrow replaced all 62 day buttons across two months. The trusted check moved focus from 10 to 9 December and left both form values on the 10th. The existing focusin path can change the active tab stop without drawing a new grid. This happens independently of React parent updates.
- Impact: Each repeated key recreates nodes and restores focus. The two-month median was 6.85 ms in the uninstrumented replay. One key remains bounded by the visible span. Lost keystrokes or a screen-reader regression were not demonstrated.
- Remediation: When only the cursor moves and the resolved target is already drawn, update the previous and next tab stops and focus the target. Preserve full render for span changes, altered constraints, day rollover and invalidated views. Reuse the existing nearest-day and RTL rules.
- Priority rationale: First remeasure after PERF-001. In the reuse experiment the two-month key median was 2.4 ms. A fast path must justify the added focus logic.
- Verification: Count replacements for held arrows, Home and End inside a month. Exercise boundaries, Page Up/Down, hidden weekdays, weeks, closed days, min/max and December 9999 in Calendar and DateField. Require one tab stop and unchanged selected values until a choice.

### PERF-004: Astro pages with separate React islands request each other's component styles

- Severity: Low
- Confidence: High
- Status: Confirmed
- Priority: Next
- Previous finding: None
- Location: `packages/react/package.json:13-21`, `packages/react/src/index.ts:29-34,50`, `packages/react/src/Button.tsx:3-5`, `packages/react/src/Calendar.tsx:3-5`, `apps/playground/src/pages/button.astro:594-595`, `apps/playground/src/pages/calendar.astro:412-413`, decision 0006.
- Evidence: **Measured.** The actual Button page requested the Calendar stylesheet. In a two-route production fixture, each route used just its own Astro component and same-kind React island. With public named imports both HTML files linked the same three stylesheets. Changing only the islands' imports to the built component modules removed the unrelated link in each direction. The Astro-only control also kept the styles separate. The package already emits separate JS modules, but the public React entry re-exports both. The result is specific to the tested bundler configuration.
- Impact: On a cold Button visit the unrelated file added 14,212 raw bytes, 2,977 bytes gzipped locally and one stylesheet request. Calendar picked up 9,224 raw bytes of Button styles. Repeat visits may reuse those URLs. No paint delay or equivalent Next.js issue was demonstrated.
- Remediation: Add a two-route Astro asset assertion alongside the existing install fixture. Evaluate a supported per-component import mapping or a build configuration that preserves CSS isolation. Keep root imports compatible and retain SSR styles. The diagnostic filesystem imports are private and unsuitable as consumer guidance.
- Priority rationale: The result conflicts with the per-page intent of decision 0006. Coordinate the choice with packaging and declaration generation before adding public paths.
- Verification: Build the same two routes from packed packages. Inspect inline and linked CSS, verify no unrelated selectors, no missing first-paint styles, proper layer order and no hydration errors. Repeat Next fixture checks before changing exports.

## Performance measurements

### Setup and reproducibility

- **Snapshot and limits.** The STATUS verification began at `45585ff`. Compared its diff with HEAD, including R-202 and the prior reports. Exported HEAD with `git archive`, applied the working diff and copied non-ignored untracked files to an isolated temporary directory. No source dependencies, ignored configuration or live credentials copied. Sequential builds with a 75 s maximum apiece. One browser and one page at a time, four completed runs capped at 60 s each. No live requests from the pages, paid calls or production load.
- **Environment.** 2026-12-22 UTC, Apple M2, macOS 27.2.1 arm64, Node 26.13.0, pnpm 12.9.1, tsup 9.0.0, Astro 7.5.1, React 19.3.1, Playwright 1.66.1, headless Chromium 161.0.8219.4. Desktop 1440 × 950, en-GB, reduced motion, no CPU throttling. Real machine contention uncontrolled. All assets served by intercepting a synthetic origin from local production output. Other network destinations blocked.
- **Preparation.** One unsupported install option was dropped. The sandboxed install reached its DNS timeout. The permitted `pnpm install --frozen-lockfile --ignore-scripts --prefer-offline` retry reused 550 packages, downloaded zero. Ran `pnpm --filter <package> build` sequentially for core, React and playground from 13:44:50 to 13:44:57. The static build reported 29 pages in 2.09 s, one observation only. Built the probe with `pnpm exec astro build --root ./perf` under the temporary playground, React integration and both workspace packages bundled. An empty initial build from a shell quoting error was discarded. Chromium launch was blocked in the sandbox. Approved local runs completed without page errors or timeouts.
- **Fixture.** One `client:load` island per route. Three controlled range cases started with both ends on 2026-12-10, showing December, December–January or December–February (31, 62 or 90 days). A single-day December delivery case had “AM” and “Free” on all 31 dates. A 350 px ScrollRow alternated choices 3 and 22 of 24. A field pair held 2026-12-10 and 14:30 with the default minute step. These are bounded scenarios based on SPEC, not measured customer frequencies.
- **Replay.** Temporary `node apps/playground/perf.mjs profile` at 13:46:21–24 counted work (one warm-up, three measured actions). `node apps/playground/perf.mjs native` at 13:46:31–41 measured uninstrumented actions. `node apps/playground/paired.mjs` at 13:46:54–13:47:13 compared instrumented arms in sequence. Each timed arm completed 19 scenarios × 16 recorded actions = 304 successful samples after four warm-ups per scenario. No discarded timed samples. Each scenario ran on already hydrated UI. Mount counts cover one fresh navigation per route per instrumented arm.
- **Timing boundary.** Start on an animation frame, take `performance.now()`, invoke a DOM click or dispatch a bubbling keydown, await five resolved promises and force pending layout by reading body height, then stop. Assertions and picker dismissal run outside the interval. Includes script and synchronous layout, excludes input queueing, later tasks and presentation. No INP, cold-load or production latency claim. Values below are medians with observed min–max in brackets, in milliseconds. There is no comparable earlier release or numeric target.
- **Actions.** Increment a sibling's own counter or the parent counter with identical calendar inputs. Alternate ArrowRight/Left between December 10 and 11. Alternate clicks on December 11 and 12 with the parent accepting changes. Check names and focus for motion, submitted dates for clicks, pressed item for the row and open state for pickers. A separate Playwright mouse and keyboard run waited 110 ms after each input to check later work.

### Interaction results

| Scenario and measurement set | Metric and unit | Observed result | Baseline or target and source | Evidence or artifact |
| --- | --- | --- | --- | --- |
| Range choice, 1 / 2 / 3 months | ms per click | 12.35 [11.7–14.7] / 22.8 [22.4–32.6] / 32.1 [31.5–36.6] | One month is the size control | Native replay |
| Unchanged parent, 1 / 2 / 3 months | ms per update | 7.45 [7.1–8.7] / 11.2 [10.7–11.9] / 15.3 [15–15.8] | Local sibling medians 0.7 / 0.45 / 0.5 ms | Native replay |
| In-view arrow, 1 / 2 / 3 months | ms per key | 3.7 [3.3–4.2] / 6.85 [6.1–7.2] / 8.2 [7.7–13] | Same focus motion, unchanged form values | Native replay |
| Delivery choice / unchanged parent / arrow | ms per action | 19.1 [18.1–22.5] / 11.75 [9.3–19.1] / 5.7 [5.3–10] | No equivalent historical baseline | Native replay |
| Date / time open | ms per open | 10.85 [6–13.5] / 8.2 [2.6–9.6] | No equivalent historical baseline | Native replay, variable native popover timing |
| ScrollRow current choice | ms per switch | 0.95 [0.6–1.7] | 24-item case only | Native replay |
| Two-month controlled range | replacements / day buttons / formatter calls | Mount 8 / 248 / 619. Parent 4 / 124 / 310. Left 2 / 62 / 154. Four clicks gave 8, 6, 8, 8 grids and 465–620 calls per click. | 2 visible grids, 62 dates | Trusted input check at 13:47:25–30, including asset sampling |

### Formatter experiment

Both arms wrapped the formatter constructor, counted arguments and inspected `replaceChildren` calls on calendar grids. Only the second arm reused instances by serialized argument list within the document. Its lookup cost is included. This temporary diagnostic covered a finite set of options. A long-lived application needs bounds. The instrumented control is the appropriate comparison for this experiment.

| Scenario and measurement set | Metric and unit | Observed result | Baseline or target and source | Evidence or artifact |
| --- | --- | --- | --- | --- |
| Two-month choice | ms and new formatters | 5.5 [4.8–6.7], 0 new after warm-up | 24.6 [23.7–42.8], 620 new | Both replaced 8 grids per recorded click |
| Two-month unchanged parent | ms and new formatters | 3.35 [3–3.8], 0 new | 11.5 [11.3–12.7], 310 new | Both replaced 4 grids |
| Two-month arrow | ms and new formatters | 2.4 [1.4–3], 0 new | 7 [6.7–8], 154 new | Both replaced 2 grids |
| Delivery choice | ms and new formatters | 6.1 [5.9–7.4], 0 new | 20 [19.1–22], 436 new | Both replaced 4 grids |
| ScrollRow negative control | ms per switch | 1.2 [0.8–2.2] | 1.05 [0.4–1.8] | Zero date formatter calls in either arm |

Final label checksums agreed across both arms for all four calendars. Per-action assertions passed. The fixed run order, short samples and constructor proxy limit causal precision. This is a feasibility check only. The three calendar findings overlap in elapsed time. Do not add their potential savings.

### Loading and CSS isolation

Temporary `node apps/playground/perf.mjs docs` recorded unique file URLs requested within 500 ms after load on one unscrolled visit per route with browser HTTP caching disabled. Values are local file byte counts, with Node `gzipSync` per file as a compression estimate. No wire totals, response headers, repeat-visit hit rates or load percentiles were measured.

| Scenario and measurement set | Metric and unit | Observed result | Baseline or target and source | Evidence or artifact |
| --- | --- | --- | --- | --- |
| Button / Calendar / TimeField / React | JS files and raw bytes | 17 / 291,093 · 15 / 289,998 · 19 / 293,583 · 15 / 293,433 | Not available | Production playground. Gzip estimates 94,317 / 93,882 / 95,591 / 94,694 B |
| All four routes | Linked CSS per page | Same six URLs, 79,536 B raw, 17,951 B gzip | Decision 0006 calls for component isolation | Local network interception and emitted HTML |
| Button / Calendar in mixed two-route build | Linked CSS per page | Both 33,149 B raw across three links | Direct-module control 18,937 / 23,925 B across two links | Sum of linked files only, inline styles excluded |
| Single Button, then two Astro-only routes | Unrelated CSS selectors | No Calendar day rule on Button, no Button rule on Calendar | Mixed case included both | Static HTML and CSS scan |

Recreate the last two rows with a production Astro app importing base CSS and rendering one Astro Button on one route and one Astro Calendar on the other. Add a matching React island to each, using named imports from `@subfloor/react`. Compare with the same build using the emitted Button.js and Calendar.js files directly in the test harness. Temporary `node split.mjs` ran four sequential production builds from 13:48:29 UTC. One earlier diagnostic run with an incorrect relative path was discarded. The final control and public build shared byte-identical named CSS assets as verified by `cmp`. The linked sets differed.

The shared React client file alone was 208,723 B raw and 64,868 B gzipped on the four sampled playground routes. Their React examples intentionally load on entry. Some E2E helpers wait for hydration before continuing. Deferring later demos warrants a separate interaction and first-use check before treating those bytes as avoidable. The playground totals do not describe an arbitrary consuming page.

## Resource efficiency assessment

### Material producers and work amplification

| Producer and source location | Environment and evidence state | Cadence/trigger and required deadline | Query/API work and cache boundary | Metered dimension, shared scope and evidence limits |
| --- | --- | --- | --- | --- |
| Calendar, DateField and TimeField in core | Observed locally at the audited SHA | Mount, input, parent commit, attribute change or resize | DOM work in one page, no remote read needed. See PERF-001–003. | Local elapsed ms and operation counts only |
| Static playground, `.github/workflows/pages.yml:7-50` | Configured on main push or dispatch | Build before publishing, then static visits and crawlers | Build produces shared hashed assets. Browser reuse depends on host caching. | Artifact bytes known locally. Deployment SHA, cache headers, visitors and transfer unknown. |
| CI and browser matrix, `.github/workflows/{ci,e2e}.yml`, root package scripts | Configured for eligible PR updates and release | Required before merge. Stale PR runs can cancel. | pnpm cache is configured. Each browser shard still invokes a build. Next fixture builds separately. | Job counts known. Runner time, overlapping jobs, failures and billing unmeasured. |
| Release, review and dependency automation | Workflow and Dependabot configuration only | Manual release, requested PR review, weekly npm and monthly Actions checks | Release polls registry only during the job, with bounded retries. Review uses a separate provider. | No invocation, usage or cost measurement. No recurring app server, shared DB or standby worker identified. |

### Scenarios and impact

| Scenario | Inputs, assumptions and evidence | Conditional resource/quota impact and model | Correctness/delivery constraints | Missing evidence and verification |
| --- | --- | --- | --- | --- |
| No human visitors | Static deployment, no scheduled application fetch identified | Changes, automation and crawlers may still drive builds or transfers | Keep required validation and dependency updates | Attribute actual traffic separately from automation with host aggregates |
| One full eligible PR revision | E2E matrix has 3 projects × 2 shards plus 2 single jobs | 8 playground builds plus 1 from verify if all run. The separate Next job also builds packages. | Shards run independently. Sharing artifacts adds transfer, version and trust checks. | Compare build, artifact upload/download and test times per job before changing CI. Local build time cannot predict runner savings. |
| Cold and repeated visits | Four sample pages share CSS URLs | Each cold visit linked 79,536 B. A warm visit may reuse files. A new hash may force a new request. | Keep current content and required initial styling | Inspect cache headers and same-session navigations on an authorized preview |
| Repeated form input | Two-month fixture, one parent update at a time | Each unchanged update produced 4 grid replacements. A click produced 6–8. These are operation counts, not billing units. | Preserve explicit repair, selection, focus and accessibility | Repeat with representative consumer forms and target devices |

### Cache and change-detection contract

| Consumer and dependencies | Required visible changes and permitted delay | No-op/time/concurrency/error cases | Evidence, finding or next check |
| --- | --- | --- | --- |
| Formatter reuse | Match locale, effective options, numbering, calendar and timezone immediately | Bound memory, preserve fallback. Reuse formatters only, never stored form values. | PERF-001. Count misses and memory across language switches. |
| Calendar view and cursor | Selection, day metadata, labels, span, limits, locale, direction, current day and layout must stay fresh | Skip equivalent healthy views. Honor removed metadata, rejected changes, reset, invalid states, resize and rollover. | PERF-002–003. Compare the cost of checking inputs with redraws avoided. |
| Static assets | New CSS must follow the correct component revision and reach the first render | Preserve SSR and layer order. Check shared URLs after CSS changes and route removal. | PERF-004. Repeat the two-route production check after packaging or bundler changes. |

**Proposed monitoring.** On calendar, adapter or bundler changes, repeat the fixed samples and compare median, spread, grid replacements, constructor counts and CSS links to this revision. Investigate unrelated style links or repeated redraws for an equivalent view. For real deployments, use existing aggregate route and build-phase metrics over comparable release windows. Separate automation where identifiable, preserve unknowns and omit raw URLs, form values and identifiers. No new polling or shared cache is proposed. Provider quotas, usage windows and reserves are unknown, so no monthly savings or spend forecast is claimed.

## Not verified

| Area | Why not verified | Evidence needed | How to get it |
| --- | --- | --- | --- |
| Field responsiveness and baseline | Local synthetic replay only | Real interaction distribution, device mix, prior revision under identical conditions | Compare authorized aggregated interaction timings and repeat on representative phones, WebKit and Firefox |
| Final remediation benefit | Diagnostic formatter experiment only | Production implementation timings, memory, focus and accessibility results | Repeat with bounded reuse, then independently measure redraw and keyboard changes |
| Next, packed consumers and CDN | No packed install, Next production build or live traffic in this run | Route assets, cache policy, SSR and hydration results | Rebuild representative packed apps and compare cold and warm requests on an isolated preview |
| Delivery cost | No actual usage or billing access | Job-phase durations, deployment revisions, transfer and quota reports | Compare like-for-like runs before considering artifact reuse |

## Checks without findings

- Core, React and the static playground built successfully. The React build warned about the ignored side-effect import of `invokers.ts`, also documented in the architecture audit. `pnpm test --maxWorkers=1 packages/core/test/dates.test.ts packages/core/test/times.test.ts packages/core/test/calendar.test.ts` passed 30/30 on this revision.
- The 24-item row made 48 repeated observer registrations per switch, but its measured cost did not justify a separate finding. The pending ScrollRow correctness issues remain separate.
- No application server or shared data cache was required to reproduce the measured work. No live release, external load or model experiment was run.

## Remediation log

Keep the findings as audited. Record later changes and verification here.

| Finding | Status (fixed in code, mitigated, accepted, deferred) | Change and date | Notes |
| --- | --- | --- | --- |
| PERF-001 | Fixed in code | SUB-122 (R-206), 2026-12-22 | `packages/core/src/date-formats.ts` keeps at most 50 formats. Measured on the playground's uncontrolled two-month range in Chromium on the owner's Mac, old and new build in turn, 80 actions each, median: next or previous month 5.3 to 0.6 ms, a choice 5.2 to 1.1 ms, an arrow key 6.3 to 1.7 ms; new formats per action 151 to 155, now 0; the same texts. Not the audit's own scenario (a controlled React range), so the times do not compare with its table. |
| PERF-002 | Fixed in code | SUB-123 (R-212), 2026-12-23 | The month compares all that its days are made from with the last drawing, and skips an equal one. Measured in Chromium on the owner's Mac, a controlled two-month React range (`/test/calendar-redraws`), 80 actions, median, two runs each on the build before and after: an unrelated parent render 3.3 to 2.4 ms and 4 to 0 grids; a choice 7.5 to 3.7 ms and 8 to 2 grids; on load 12 to 2 grids. Timed as in this report, but on another page, so compare the pairs, not its table. |
| PERF-003 | Fixed in code | SUB-123 (R-212), 2026-12-23 | The same comparison: an arrow key to a day in view moves the tab stop and the focus only. Same measurement: 2.7 to 0.8 ms and 2 to 0 grids. |
| PERF-004 | Accepted | SUB-124, 2026-12-23 | By the owner, as it is: about 3 kB gzipped and one request on a first visit, with no change to what is drawn. An import path for each component would be new public API. Decision 0006 is corrected, as it said that Astro splits these styles by page. No test was added. |
