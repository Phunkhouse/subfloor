# Production audit: Subfloor v1.0 readiness

- Date: 2026-12-22
- Scope: First stable release of @subfloor/core, @subfloor/react and @subfloor/astro, upgrades from 0.33.x, GitHub Pages, release controls and recovery. Evaluated the merged source and a separate working snapshot of SUB-122.
- Audited project commit: 26483ffa714dcfd51aa9899d653b845018c9fa16
- Toolkit commit: da1bdca0bc8f2547194056af1ac9ae996f2ac802
- Toolkit working tree: Modified by untracked `.claude/` only. No tracked changes.
- Previous audit: None for production. No PRD IDs or `docs/audits/context.md` found. Related [correctness](correctness.md), [architecture](architecture.md) and [performance](performance.md) evidence used. Security follow-up is tracked separately under SUB-121.
- Evidence sources and access limitations: Confirmed by Codex on 2026-12-22 from repository files, GitHub Actions and settings readbacks, public npm metadata, one public documentation route and local simulations. No real 1.0.0 candidate, publication, workflow dispatch, provider changes, live load test or consumer deployment. All proposed gates and remediations below are recommendations for the owner.

## Executive summary

**Recommendation: hold v1.0.** A local rehearsal produced three matching 1.0.0 archives. In a built consumer using those archives, a React refresh silently reverted a newly entered appointment, a Calendar kept returning a single value after switching to range mode and an ejected Astro DateField duplicated the installed controls. These are concrete risks to a stable contract. They remain reproducible with the formatter changes in `d272a32`.

The current changesets produce **0.33.1**. Keep that patch decision separate from declaring the API stable. In particular, the patch fixes the December 9999 freeze, invalid quantity rounding and two eject issues. A production release still needs the actual release PR, independent checks and the owner's normal approval process.

This report counts four new operational findings. Existing component defects and the already tracked SUB-125 are assessed as release risks below and are not counted again.

| Severity | Confirmed | Suspected |
| --- | ---: | ---: |
| Critical | 0 | 0 |
| High | 0 | 0 |
| Medium | 3 | 0 |
| Low | 1 | 0 |

## Release blockers

**Proposed v1.0 gates.** These recommendations apply to the first stable release. They do not change the project's release policy or imply that every backlog item must be finished first.

| Decision | Evidence on locally packed 1.0.0 simulations | Exit condition |
| --- | --- | --- |
| Hold for [COR-002](correctness.md#cor-002-a-react-render-discards-a-pending-date-or-time-edit), SUB-113 | In a hydrated en-GB form, enter 15 December or 14:37 and blur. The control submitted 2026-12-15 and 14:37. With an unrelated parent render before blur, FormData contained 2026-12-10 and 10:30. This is a silent submission of old values. | Preserve the edit through an unchanged render. Verify Enter, blur, reset, real external replacements and one change notification in the packed consumer. Cover related picker updates COR-005 and COR-008. |
| Resolve [ARC-002](architecture.md#arc-002-a-react-calendar-can-change-input-shape-without-changing-its-controller), SUB-120 | Change a mounted Calendar from single to range and select 11 then 12 December. The callback returned a string and the end field was empty despite the range props. See R-173 and R-176. | Recreate the controller with the correct shape or explicitly define the supported remount contract before freezing it. Test callback type and both form values in each direction. The earlier architecture audit recorded a working keyed control. |
| Resolve or explicitly limit mixed installation support, SUB-125 | On an Astro page the packaged DateField produced one text control alone. Beside an unchanged ejected DateField both roots produced two each. Installed and ejected NumberFields each advanced from 2 to 3 on one ArrowUp, confirming the R-205 fix is narrower. | Give each copy its own discovery and cleanup scope, or document an owner-approved coexistence limit before 1.0. Verify both loading orders and swaps. Check the other components covered by SUB-125. Also cover [ARC-003](architecture.md#arc-003-astro-page-cleanup-dismantles-a-persisted-react-datefield) on a persisted React island. |
| Establish the upgrade and recovery path | PRD-001 and PRD-002 affect the first migration and partial-publication response. | Publish an explicit, tested migration with matching versions and rehearse the recovery decision table locally before approving the stable rollout. |

**Before tagging the actual candidate**, retain the usual required checks on its exact revision, the runbook's released Safari checks on Mac and iPhone, the packed Next and Astro installation check, npm approval with 2FA and final registry integrity comparison. No 1.0 release candidate existed to certify. The owner can prioritize the remaining security and performance work separately.

## Coverage log

| Area or component | Coverage (reviewed, sampled, skipped) | Evidence or sampling method | Limitation or reason skipped |
| --- | --- | --- | --- |
| Versioning and support | Reviewed | README, package manifests, AGENTS public surface, SPEC R-65, R-71, R-103, R-162, R-176 and R-202–206, assumptions C-12, consumer rules, decisions 0006, 0016 and 0023, Changesets and release rules | No owner-approved final 1.0 API snapshot. See compatibility decisions. |
| GitHub delivery and rollback | Reviewed | Workflow definitions, successful job lists, environment restrictions, rulesets, runbook, release and install scripts, tag targets and public npm timestamps | No stage, approval, tag push, remote mutation or real rollback. |
| Package consumers | Sampled | Production Astro application with React island and CLI copies from local archives, TypeScript, Chromium controls, simulated pnpm registry | Real downstream lockfiles, Next production against 1.0 and lower peer floors unverified. |
| Pages, availability and cost | Sampled | Successful deploy, production base-path build, static link inventory and public NumberField page, hosted service limits and workflow budgets | No traffic measurements, alert delivery tests or provider-internal edge policy. |
| Secrets and operational access | Reviewed | GitHub job scopes, environment policies, stage-only design and separate owner confirmation. Review workflow sampled as CI automation only. | No secret material inspected. Private npm publisher rights, enabled integrations and paid-provider budgets unverified. |
| Migrations, state and restore | Reviewed | Static files and packages, theme localStorage key, source tags, versioned consumer guidance, local copies and rollback policy | No project-operated DB, queues, server-side user accounts or data migrations. Full repository disaster recovery not exercised. |

### What is actually deployed

| Surface | Confirmed evidence on 2026-12-22 | What it establishes |
| --- | --- | --- |
| Public npm | [Core](https://registry.npmjs.org/@subfloor%2fcore/latest), [React](https://registry.npmjs.org/@subfloor%2freact/latest) and [Astro](https://registry.npmjs.org/@subfloor%2fastro/latest) all returned 0.33.0, exact adapter dependency 0.33.0 and provenance metadata. All three local annotated tags resolve to `45585ff`. | Current observed distribution. Provenance metadata was present. No independent attestation verification. |
| Last release | [Run 51044438927](https://github.com/Phunkhouse/subfloor/actions/runs/51044438927) on `45585ff` succeeded on attempt 2. All 18 returned jobs were successful, including install, stage and tag. Runbook line 24 documents the initial staging failure. | The retry process has worked after an empty staging result. This does not prove a rejected version can be restaged. |
| PR and main | [PR #207](https://github.com/Phunkhouse/subfloor/pull/207) merged as `26483ff`. [CI](https://github.com/Phunkhouse/subfloor/actions/runs/51080682316) and [E2E](https://github.com/Phunkhouse/subfloor/actions/runs/51080682355) on PR head `bac5c81` returned 2 and 11 successful jobs, including Next and all eight browser jobs. | The initial STATUS entry still said open. The merge and subsequent handoff establish the new state. PR-head results are not release checks on a versioned candidate. |
| GitHub Pages | [Run 51082741491](https://github.com/Phunkhouse/subfloor/actions/runs/51082741491) built and deployed `26483ff`. HTTPS enforced. [NumberField](https://phunkhouse.github.io/subfloor/number-field/) served the new R-204 text. | Current public example is ahead of npm. See PRD-003. |
| Working branch | While auditing, the checkout moved from main to `fix/reuse-formatters` at the same HEAD with SUB-122 under development. The second snapshot includes `date-formats.ts`, affected date/time and eject code, regression tests, changeset and handoff updates. | Evaluated separately. Neither the patch nor either local 1.0 simulation was deployed by this audit. |

### Local verification

Used a disposable export of HEAD with tracked diff and non-ignored untracked files. At start only `apps/next-fixture/AGENTS.md` was untracked. No source Git metadata, installed modules or credentials were copied. The SUB-122 files were refreshed separately. During this audit another process committed `d272a323e06b95c43f6cba7620489b2049956732` on `fix/reuse-formatters`. Git blob IDs for all 10 changed paths other than `docs/STATUS.md` match the second snapshot. The final handoff describes the open PR. The test claims below cover the matching source and changeset. All simulated version edits and generated archives stayed outside the checkout. The closing status retained the same untracked fixture instructions with the same blob ID and added only this report.

- **Preparation.** Node 26.13.0, pnpm 12.9.1. Sandboxed dependency setup failed DNS. The permitted `pnpm install --frozen-lockfile --ignore-scripts --prefer-offline` retry reused 550 packages and downloaded zero. No package publishing command or GitHub test run was used.
- **Tests.** `pnpm test --maxWorkers=1` with release rules, CI changes, calendar, numbers, eject-types and eject-beside passed 109/109 on merged code. With SUB-122, calendar, date-formats, dates, times and both eject suites passed 63/63. The test selections overlap. These are focused results, not a new full verify.
- **Build.** Ran the core, React and playground build scripts sequentially with the Pages SITE and BASE_PATH. The 30-page static output contained 130 files totaling 2,858,591 bytes. A scan found no missing local targets among quoted root-relative HTML href/src links. It excluded script-generated and external links.
- **Version rehearsal.** With three outstanding patches on main and four on the working snapshot, `pnpm changeset version` produced 0.33.1 on all packages. Restoring the original metadata in the copy and supplying a synthetic major changeset produced 1.0.0. The pure `releaseProblems` check rejected an unversioned 1.0 attempt and accepted the prepared version for main. A core-only major moved all packages but put the milestone text in core alone. Explicitly naming all three produced a major entry in every changelog. Use the latter for shared migration instructions.
- **Artifacts.** Ran the isolated `node scripts/release/release.mjs pack <scratch-folder>` path. Both adapters declared exactly 1.0.0 for core. Explicit export targets, README, LICENSE and changelog files were present. Checked 25 CSS files under the wildcard on the second build. The first simulation reused the compiled merged code with versioned metadata. The second rebuilt core and React after versioning.
- **Consumer rehearsal.** Extracted the three local archives under a temporary consumer, using isolated workspace framework dependencies, Astro 7.5.1, React 19.3.1 and the documented bundling settings. Strict TypeScript with library checking passed for the consumer and ejected ThemeMenu. The second harness needed declarations for its own two test-only window hooks before it passed. Astro produced static pages with the React island, DateField and ejected NumberField. A single headless Chromium 161.0.8219.4 loaded only intercepted local files. The same three failures above reproduced on both snapshots. The corrected NumberField retained 20.4 as invalid with max 20. No full fresh-registry install was inferred from this.
- **Upgrade rehearsal.** Used a throwaway loopback registry and isolated home with synthetic metadata for 0.33.0 and 1.0.0. Both versions used locally packed code, with 1.0.0 advertised as latest and both dates outside the one-day waiting period. The older archive used the merged source with its original version label. This exercises package selection only. No public archive was replaced or treated as identical. The initial local bind was blocked in the sandbox. The approved retry worked with install scripts and automatic peer installation disabled. See PRD-001.

## Findings

### PRD-001: The documented upgrade command leaves 0.33.x consumers on the old release line

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `packages/core/consumer-rules.md:86-93`, `README.md:35-43,92`, `docs/runbook.md:28-34`
- Evidence: In a consumer declaring both packages as `^0.33.0`, `pnpm up @subfloor/core @subfloor/react` completed successfully with both on 0.33.0 even though 1.0.0 was available. With the same pnpm 12.9.1 setup, `pnpm up @subfloor/core@1.0.0 @subfloor/react@1.0.0` installed both at 1.0.0 and wrote `^1.0.0`. This matches [pnpm update semantics](https://pnpm.io/cli/update). The shipped guide already warns about 0.x ranges, changelogs and ejected files. Its one example stays within the old range. The README covers fresh installs.
- Impact: A project can run the indicated update and pass its tests against the previous major. A release announcement pointing only at the new installed rules cannot reach users who never installed the new version.
- Remediation: Put the explicit command and target version in all three migration notes and the release announcement once all three artifacts are verified. Include `@subfloor/astro@1.0.0` for projects using Astro and update only the packages already used. Preserve a known-good manifest, lockfile and local copies first. Respect the project's package age policy. Explain incompatible type and behavior changes alongside removals and renames.
- Verification: Start with a pinned and a caret 0.33.x installation. Inspect `pnpm list`, `pnpm why @subfloor/core` and the lockfile for one matching core. Compare the shipped rules, port or regenerate ejected code and CSS, run the downstream production builds and exercise the changed screens. Restore the saved files and verify a frozen installation.

### PRD-002: Partial publication recovery leaves the default install target unresolved

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `docs/runbook.md:10,31-43,68-70,81-83`, `scripts/release/release.mjs:73-91,120-155`, `scripts/release/rules.mjs:82-98`, `README.md:35-43,92`
- Evidence: The owner approves three packages separately with the default tag, core first. The public 0.33.0 timestamps on 2026-12-22 were [core](https://registry.npmjs.org/@subfloor%2fcore) 11:33:27.137, [React](https://registry.npmjs.org/@subfloor%2freact) 11:33:32.712 and [Astro](https://registry.npmjs.org/@subfloor%2fastro) 11:33:37.810 UTC. That 10.673 s span shows sequential publication. It does not measure CDN visibility or prove any failed install. Exact adapter dependencies help, but a separate direct core install follows its own range. New release runs reject an already public version. Atomic Git tags protect history only. The runbook addresses deprecation, notifications and a fixed patch. [Deprecation](https://docs.npmjs.com/cli/v11/commands/npm-deprecate/) warns consumers. The [default dist-tag](https://docs.npmjs.com/cli/v11/commands/npm-dist-tag/) is a separate control. The recovery steps never verify or reconcile all three defaults. The environments summary still lists 0.3.0 as latest as of December 1.
- Impact: If publication stops after a bad core goes public, a fresh unversioned install can mix release lines or keep selecting an affected version. Moving a default back to a 0.x release alone cannot satisfy existing `^1.0.0` consumers. No failed rollout was observed.
- Remediation: Add the owner decision table below. Read current versions and integrity from the registry during an incident. Keep the existing [trusted publisher](https://docs.npmjs.com/trusted-publishers/) limited to staging. Define who may restore defaults, verify the result and send an all-clear.
- Verification: Rehearse locally with only core visible, an interrupted adapter, a mismatched archive and a corrected full set. Check unversioned, locked and 1.x consumers separately. Require all public hashes and Git targets to agree before declaring recovery. No live rollback was attempted.

**Proposed owner response for the first stable release**

| Observed state | Immediate action | Exit evidence |
| --- | --- | --- |
| Nothing public | Stop approvals. Inspect the staged set and service status before retrying per the runbook. Preserve the release SHA and packed checksums. | One expected staged file per package. Use a new version if the old one cannot be staged again. |
| Partial and expected | Pause announcements. Verify public integrity and remaining staged SHASUMs against that run. Complete only the matching set under owner approval or escalate an unavailable package. | All three versions and defaults agree. Only then authorize the verified tag job. |
| Unexpected hash or defective public file | Stop approvals and tagging. Preserve evidence and notify consumers. Restore their known-good lockfiles, manifests and ejected sources. Deprecate affected versions under owner control. If permitted, the owner can realign defaults to a tested compatible set and read them back. | Ship a coordinated corrected version, e.g. 1.0.1 for a bad 1.0.0. Check fresh and upgraded consumers. Do not assume 0.33.0 is a universal fallback given COR-001. |
| Registry correct, Git tags missing | Retry only the tag job on the original verified run or follow the integrity-first fallback in PRD-004. | All three annotated tags resolve to the release commit and all registry hashes match. |

### PRD-003: Public component guidance promises unreleased behavior

- Severity: Medium
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `.github/workflows/pages.yml:6-10,23-50`, `apps/playground/src/pages/number-field.astro:162-181`, `packages/astro/README.md:20-22`, `docs/runbook.md:9-10`
- Evidence: Pages publishes main independently of npm. The [public NumberField page](https://phunkhouse.github.io/subfloor/number-field/) at the deployment of `26483ff` explained that 20.4 stays out of range above a maximum of 20 and that form reset checks the value. The response contained no 0.33.0, 0.33.1 or unreleased marker. All three default npm versions were still 0.33.0 at `45585ff`, before the recorded COR-003 and COR-007 fixes. The local packed build retained the invalid value. Versioned rules help installed users, yet the adapter README links to the rolling site.
- Impact: A consumer relying on the published demo to validate quantities can ship a different submission or reset behavior with the latest package. Delayed or partial releases extend that gap.
- Remediation: Mark the affected example with the first required version and an unreleased notice until the complete set is verified. Link to the current released rules. A stable site tied to verified releases with a separate main preview is an alternative if the owner wants it.
- Verification: Build with `BASE_PATH=/subfloor/` before, during and after a simulated partial publication. Confirm the notice remains until every required package is available, links resolve and the displayed example matches the corresponding installed package.

### PRD-004: The manual release fallback pushes protected tags before verifying package integrity

- Severity: Low
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `docs/runbook.md:43,57-66`, `.github/workflows/release.yml:161-179`, `scripts/release/release.mjs:120-155`, GitHub ruleset `protect-release-tags`
- Evidence: The backup procedure checks public version presence in step 3, pushes tags atomically in step 4 and compares integrity in step 5. The ordinary workflow and the narrower tag-only recovery at line 43 already compare hashes first. The active tag rule prevents update, deletion and force push without a bypass.
- Impact: If a manual publication produced different bytes, discovery could follow an effectively immutable association between the wrong artifact and source. This is a rare fallback. No mismatch was observed.
- Remediation: Preserve all three packed artifacts and digests before publication. Compare the public integrity values and intended tag targets against that build before the atomic push. Stop on any missing or conflicting result.
- Verification: Walk the revised instructions against missing, different and matching mock results. Only the matching set should reach the push step. The existing `compareWithNpm` and `missingTags` tests cover the automated checks.

## Resource efficiency assessment

### Material producers and work amplification

| Producer and source location | Environment and evidence state | Cadence/trigger and required deadline | Query/API work and cache boundary | Metered dimension, shared scope and evidence limits |
| --- | --- | --- | --- | --- |
| Pages, `.github/workflows/pages.yml:6-50` | Main deployment observed on `26483ff` | Push or manual dispatch, build 15 min and deploy 10 min timeouts | Static build with pnpm cache, one Pages artifact, serialized deploys. Browsers and crawlers fetch static assets. | Site size and monthly transfer. No separate project origin, preview runtime, standby server or DB identified. No traffic log. |
| CI and browser checks, `.github/workflows/{ci,e2e}.yml` | PR #207 observed, source at `26483ff` | PR updates and reusable release checks, 20 min per heavy job | Eight browser jobs each build the site, verify builds it again, Next builds its fixture. Frozen installs use pnpm cache. Superseded PR runs can cancel. | Concurrent runners, minutes, registry reads and cache storage. The critical path follows the slowest parallel job plus dependencies. Total work spans all jobs. |
| Release, `.github/workflows/release.yml`, `scripts/release/release.mjs:31-91,120-155` | 0.33.0 observed on `45585ff`, current source reviewed | Owner dispatch. Pack, install, stage and tag timeouts of 10, 15, 10 and 20 min | No setup-node cache from pack onward. Real preflight reads three versions. Three sequential stages. Tag reads all three in parallel per round. | Registry availability, runner minutes, artifacts and approval delay. Approval waiting time and provider quotas unmeasured. |
| Dependency checks and review, `.github/dependabot.yml`, `.github/workflows/claude.yml` | Configured on main | Weekly npm and monthly Actions checks. Review on matching PR interactions, 20 min timeout. | Dependency updates can trigger PR checks. Review may read PR context and invoke a model. No model in the UI runtime. | Shared provider quotas, review frequency, tokens and actual charges unknown. No recurring project health probe found in workflows. |

### Scenarios and impact

| Scenario | Inputs, assumptions and evidence | Conditional resource/quota impact and model | Correctness/delivery constraints | Missing evidence and verification |
| --- | --- | --- | --- | --- |
| No visitors | Static site, no application timers on a server. Background work can follow pushes, bots, releases and reviews. | No project-operated compute to keep awake. For F full validations expect 9F playground builds plus one per Pages build, before retries. | Retain complete release validation even when PR path filtering would skip it. | Compare actual overlapping job timelines, cancellations, queue times and cache misses in Actions over a representative release month. |
| Cold traffic and crawlers | [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) checked 2026-12-22. Local output 2,858,591 bytes against 1 GB site size, under 0.3%. Custom workflow exempt from the soft ten builds/hour rule. | Illustrative only. At 0.5 MB delivered per cold visit, 100,000 visits/month would use 50 GB. With B GB of other transfer, headroom against the soft 100 GB/month would be 50 − B GB before reserve. Site size does not measure transfer. | Maintain working base paths and availability. Provider throttling can return 429. No observed exhaustion. | Actual compressed bytes, warm hit rate, bots, billing/reset window and alerts unknown. Check existing provider evidence if available and measure a representative cold/warm navigation locally. |
| Slow publication or outage | 20 tag rounds of three parallel no-cache requests, each with a 30 s timeout, up to 19 sleeps of 30 s | At most 60 reads per attempt. Sleeps alone can take 570 s. Slow successful 404 responses add elapsed time, so the runbook's ten minutes is approximate. The job caps execution at 20 min. | Missing data delays tags. Hash mismatch, timeout or non-404 error stops the run. Avoid overlapping retries, especially during a registry or transparency log outage. | Rehearse delayed 404, non-404 errors and recovery with a local stub. Correlate any real failure with Actions and provider status. |

**Proposed response.** Have the owner review available monthly transfer and runner trends weekly and around release day, using provider reports where available. If projected transfer through reset plus an illustrative 20 GB reserve reaches 100 GB, investigate large assets and crawler traffic. The reserve allows about 40,000 extra visits at the assumed size. It is a planning choice with low confidence until a real peak is measured. For 429s, repeated failed deploys or a spike in review jobs, check provider status and the affected URLs or triggering events immediately. Pause redundant reruns, preserve evidence and contact provider support if necessary. No monitoring was added. Neither account headroom nor dollar savings are established.

### Cache and change-detection contract

| Consumer and dependencies | Required visible changes and permitted delay | No-op/time/concurrency/error cases | Evidence, finding or next check |
| --- | --- | --- | --- |
| Pages HTML, asset URLs and npm versions | Mark new behavior until all packages are available. Keep previous working docs reachable. | A docs-only push can redeploy. Registry approval and edge refresh have independent clocks. | PRD-003. Edge invalidation and recovery time unmeasured. |
| pnpm store, lockfile, fresh consumer install | Reuse downloaded content but respect frozen dependency resolution and release age. | An upstream dependency can become eligible with no source change. Fresh install catches failures a cached fixture may miss. | Runbook line 22 documents the 0.22.0 incident. PRD-001 covers direct consumer ranges. |
| PR filter and release jobs | Code additions, deletions and moves must trigger the relevant checks. | Documentation-only changes can skip expensive work. A mixed rename can mask a deletion. Releases take the full path. | See COR-014 and `scripts/ci/changes.mjs`. Verify old and new names before broadening skips. |
| Registry reads and protected tags | Every digest matches one pack run at the intended commit. No stale fallback. | Matching tags are idempotent. Divergent hashes and wrong targets stop progress. | Automated rules tested, PRD-002 and PRD-004 cover recovery. |
| Browser formatters on SUB-122 | Respect locale and option changes without caching a selected date or current day. | Browser-local reuse only. Date boundaries and changing props still require correct behavior. | Focused tests passed. No claim about production savings or a deployed cache. See PERF-001 and COR-011. |

## Not verified

| Area | Why not verified | Evidence needed | How to get it |
| --- | --- | --- | --- |
| Final stable artifact and downstream upgrades | Only synthetic milestones existed. No release authorization or downstream checkout in scope. | Green release revision, clean Next and Astro installs, one real consuming project with reviewed lockfile and working rollback | Run the standard release checks on the final SHA under owner authorization. Compare the candidate and registry integrity and exercise the upgrade in a representative project. |
| Peer and runtime floor | Node 26 and React 19.3.1 sampled. Astro peer allows >=5.0.0 while `packages/core/consumer-rules.md:27` recommends 7.5+ and gives a 7.4.x plugin workaround. `docs/SPEC.md:219` defers a higher peer. | Compatibility evidence for supported Node 20+, React 19 and Astro releases with appropriate framework runtimes | Test the lowest declared combinations and current ones in isolation. Record any owner-approved floor change before 1.0. The historical Astro incident alone does not establish a current failure. |
| Released Safari and accessibility | Chromium sample and previous CI cannot certify physical devices. | Current Mac and iPhone Safari form and Segmented checks, supported older Safari fallback, badge VoiceOver result | Record actual OS and browser versions, selection, caret, touch scrolling, keyboard focus, fallback and announced name per runbook and STATUS. |
| Provider and owner controls | Private npm settings, owner recovery access, 2FA enforcement, rejection followed by restaging, waiting and rerun after partial approval were outside the readback. | Dated owner confirmation for all three packages, service recovery steps and incident evidence | Review settings privately. Rehearse offline first. Observe a later authorized release without provoking production failure. |
| Availability and recovery | No account traffic, independent backup, alert route or recovery drill was available. No server data store identified. | Provider limits and timeouts at the edge, alert recipient and delivery, restore of a known version and documentation | Inspect available provider dashboards and notification settings. Rebuild a known tag in isolation and compare its output with retained digests. Record restoration time and verify public paths after a controlled redeploy. |
| Remaining related issues | No exhaustive rerun of previous audits, private security review or full browser matrix | Owner disposition for COR-005/006/008–011/014, ARC-003, SUB-121 and remaining performance items | Recheck affected flows on the actual candidate, especially stale limits, Undo, focus, overnight changes and persisted islands. Record accepted limitations and fixes separately. |

## Checks without findings

- **Branch and deployment controls.** GitHub readbacks required a PR and `check` and `playwright` on main. Required approving review count was zero, so owner review remains procedural. The `github-pages`, `npm` and `release-tags` deployment policies restricted branches to main. The last two disallowed administrator bypass. The tag environment required a reviewer. The protected release tag pattern was active.
- **Package delivery.** The stage job requires the preceding checks, uses OIDC and downloads packed output without checking out or installing project code. It compares all three SHA-512 digests before staging with provenance. The separate tag job checks public integrity before its atomic push. Local tests covered release rules. No credential values were accessed.
- **Configuration and state.** The static build uses SITE and BASE_PATH. The browser theme preference is client-local. No shared application database, server migrations, worker queue or application health endpoint was identified. A useful smoke check is to fetch a static page and its assets, then check all three registry versions and digests.
- **Stable API decision.** The project identifies exports, props, classes, data attributes, events and CSS tokens as public. [Semantic Versioning](https://semver.org/#spec-item-5) makes 1.0.0 the public API baseline. The proposed release review should also record observable behavior, supported peers and the boundary for ejected copies. Compare this inventory with the last 0.x release and include any required migrations in every affected changelog.

## Remediation log

Keep the audited findings unchanged. Record subsequent fixes, mitigations, acceptance or deferral here with verification evidence.

| Finding | Status (fixed in code, mitigated, accepted, deferred) | Change and date | Notes |
| --- | --- | --- | --- |
| PRD-001 | Fixed in the docs | SUB-126, 2026-12-22 | Consumer rules, the four READMEs and runbook step 7 name the version. Tried with pnpm 12.9.1 on published versions: from `^0.21.0` and from `0.21.0`, `pnpm up` without a version exits 0 and stays on 0.21.0; with `@0.23.0`, both move to 0.23.0 with one core in the lockfile. Not tried: a downstream project, `@subfloor/astro`, a real 1.0.0. |
| PRD-002 | Fixed in the docs | SUB-127, 2026-12-23 | The runbook has a table of the states with who does what and when each is finished, how to read and move `latest`, and what to tell the projects. Tried on a local copy of npm's data with only core `0.33.2` public: moving `latest` back gives one good core in npm and pnpm; deprecating alone leaves two cores in a new pnpm install. Not tried: moving `latest` or deprecating on npm itself, a 1.x consumer. |
| PRD-003 | Fixed in the workflows | SUB-128, 2026-12-23 | The owner chose to publish the site only from releases. `release.yml` publishes it as its last job, after `tag`, which passes only once npm has all three packages with the packed checksums; `pages.yml` builds that tag and no longer runs on a push. So before and during a partly public release the site shows the previous one. `scripts/ci/workflows.test.ts` checks it. [Run by hand](https://github.com/Phunkhouse/subfloor/actions/runs/51375445418) for `0.34.0`, it built that tag, and the 23 pages compared were identical to before. The job inside a release first ran with [`1.0.0`](https://github.com/Phunkhouse/subfloor/actions/runs/51396429792), after `tag`, and the site then showed that version. The adapters' READMEs need no change: the site they link to is a release's. |
| PRD-004 | Fixed in the docs | SUB-127, 2026-12-23 | By hand now packs once, publishes those files, and tags with the workflow's own step, which compares all checksums first. Rehearsed with a local remote and a stand-in for npm: no tags with nothing public, only core, Astro missing or another file; all three tags with the matching set. Publishing itself only as a dry run. |
