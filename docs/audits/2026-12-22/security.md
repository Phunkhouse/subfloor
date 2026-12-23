# Security audit: Subfloor

- Date: 2026-12-22
- Scope: Defensive review of the 0.33.0 workspace, SUB-111 branch, repository history, UI and storage controls, GitHub Pages, CI, review automation and npm delivery.
- Audited project commit: 9de2c6dfefdd1b658abe81efd03cb6efc2a2cce9
- Toolkit commit: da1bdca0bc8f2547194056af1ac9ae996f2ac802
- Toolkit working tree: Modified by untracked `.claude/` only. No tracked changes.
- Previous audit: None for security. No SEC IDs or `docs/audits/context.md` found. [Correctness](correctness.md) and [architecture](architecture.md) provide context.
- Evidence sources and access limitations: Confirmed by Codex on 2026-12-22 using the local checkout, public repository metadata, official documentation, local scans and targeted regression tests. No live application testing, exploitation, private settings inspection or release operations. Recommendations are proposals.

**Handling.** GitHub metadata confirmed public visibility. `git check-ignore -v docs/audits/ docs/audits/2026-12-22/security.md` returned 1. This file can be added to public history. Keep it private and uncommitted pending remediation and disclosure review.

**Published** on 2026-12-23 with the owner's approval, after SEC-001 was fixed (#216).

## Executive summary

One low-severity supply chain risk was confirmed. Half of the external action references can change independently of the reviewed workflow. The direct release steps already use full commit IDs. Apply the same control to the workflows that validate the release, prepare the Pages artifact and run PR review.

Gitleaks reported no matches in the scanned history or working snapshot. All 35 selected tests passed. These checks cover specific controls only. They do not establish that deployed settings, other dependencies or downstream applications are secure.

| Severity | Confirmed | Suspected |
| --- | ---: | ---: |
| Critical | 0 | 0 |
| High | 0 | 0 |
| Medium | 0 | 0 |
| Low | 1 | 0 |

## Release blockers

- None established within the reviewed controls. Authorization to publish and proof of current release readiness are outside this review. The previous calendar freeze (COR-001) is covered separately below.

## Coverage log

| Area or component | Coverage (reviewed, sampled, skipped) | Evidence or sampling method | Limitation or reason skipped |
| --- | --- | --- | --- |
| Scope and data | Reviewed | README, SPEC R-77, R-79, R-162 and R-202, STATUS, runbook, decisions 0016 and 0020, manifests and prior audits | Historical owner attestations do not verify current service settings. |
| UI and browser storage | Sampled | Early theme script, storage events, Calendar and Snackbar text, Astro layout and Next fixture | Other component combinations, consumer-supplied content, URL policies and production headers unverified. |
| Authentication, tenant access and business authorization | Skipped | Static site and UI packages have no project-owned user accounts, tenant data, private APIs or database. Reviewed delivery permissions separately. | Consumer applications own server validation and access control. The Next application is a test fixture. |
| Availability and automation | Reviewed | Pages artifact, workflow triggers, concurrency, timeouts, review job, release polling, local calendar regression tests | No requests to the deployed site, load tests, billing data or quota measurements. |
| Release and dependency controls | Reviewed | All five workflows, 34 external action references, pnpm config and lockfile, release rules, file lists, Dependabot, three documented advisories | No full advisory inventory, environment readback, package download from the public release or provenance attestation verification. |
| Secrets | Sampled | Redacted Gitleaks scan of all local Git refs and non-ignored working files before dependency installation | No ignored files, remote-only refs, CI logs, account secrets, generated bundles or nested archive scan. |
| Local CLI | Sampled | `packages/core/bin/eject.mjs:426-484` selects a component manifest, checks the adapter and writes to the developer's output directory | Trusted developer operation. No hosted file-upload or remote CLI service in scope. |

### Exposure and safeguards

- **Public site.** `apps/playground/astro.config.mjs` defines a static build. `.github/workflows/pages.yml:7-50` uploads only the playground output and separates the deployment permission from the build. Visitor requests consume static hosting and transfer capacity. No Subfloor request handler, upload, per-user queue, outbound paid call or shared database was identified in that deployment. Body and account rate limits therefore belong to any consumer adding those endpoints. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) describe a soft monthly bandwidth limit and possible HTTP 429 responses. Edge rules, keys and actual usage remain unverified.
- **Browser.** Form values belong to the embedding page. A client-side validation result cannot establish authorization. R-77 explicitly stores a theme preference, an exception to the general storage statement in SPEC. The default key is `sf-theme`. `packages/core/src/theme.ts:57-109` serializes the configured key, escapes the inline script boundary and selects only light, dark or system behavior. The Astro and Next examples insert the generated script at `apps/playground/src/layouts/Docs.astro:45` and `apps/next-fixture/app/theme-menu/page.tsx:10`. Sampled labels and messages use text nodes in `calendar.ts:475-542` and `snackbar.ts:159,390`.
- **Client availability.** [COR-001](correctness.md#cor-001-rendering-december-9999-never-finishes) concerns page responsiveness. The local R-202 change in `packages/core/src/calendar.ts:349-355,444-462` bounds month rendering. Five tests with an iteration guard passed. No evidence here of a shared service outage, an external delivery path to another user's session or a published fix. The open CI selection issue COR-014 remains in the correctness report. Release workflow calls run the full checks.
- **PR automation.** CI and E2E use read access to contents, cancellation per PR and 5–20 minute job timeouts. Review events enter a separate 20-minute job with read permissions plus OIDC and a secret supplied to the review action. The workflow does not configure non-writer exceptions. [Anthropic's access rules](https://code.claude.com/docs/en/github-actions) and `docs/runbook.md:89-93` describe a write-access check. A workflow being scheduled does not establish that a model was called. No inference of arbitrary paid access or privileged model actions. Current app grants and provider budgets remain unverified.
- **Publishing.** Decision 0016, `.github/workflows/release.yml:15-33,59-179` and `scripts/release/rules.mjs` separate checks, packaging, install verification, staging and tagging. A real release requires main and matching package versions. Stage has no checkout, compares SHA-512 values to pack outputs, requests provenance and uses OIDC. Tagging checks registry integrity and existing tags. Registry polling has bounded retries and a 30-second request timeout (`scripts/release/release.mjs:29-59,121-141`). [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) supports staged publication. The runbook requires separate owner approval. Actual publisher and reviewer restrictions must be verified at the providers.

## Findings

### SEC-001: Validation, Pages build and review jobs use mutable action versions

- Severity: Low
- Confidence: High
- Status: Confirmed
- Previous finding: None
- Location: `.github/workflows/ci.yml:32,58-62`, `.github/workflows/e2e.yml:37,88-101,125-140`, `.github/workflows/pages.yml:23-25`, `.github/workflows/claude.yml:30`. Compare `.github/workflows/release.yml:51-57,109-118` and decision 0016.
- Evidence: A read-only count of external `uses:` entries found 17 references to major-version tags among 34 references. CI has four, E2E nine, Pages three and review one. All 14 external references directly in release.yml use full commit IDs, as do the review action itself and both Pages upload and deployment actions. The release also calls CI and E2E. Those jobs still resolve tags. The two Playwright container declarations use a version tag and are excluded from the action count.
- Exploitation conditions: An upstream change to a referenced tag must introduce untrusted behavior and a subsequent job must resolve that change. A normal contributor cannot redirect an upstream reference merely by opening a PR. No compromise or unexpected action revision was observed.
- Impact: Validation results or generated public documentation could change without a corresponding repository diff. Read-only validation permissions, a separate release pack job, checksum comparisons and owner approval limit the impact on npm delivery. No ability to publish a package directly was established.
- Remediation: Extend the existing release convention to the other four workflows. Verify each revision against its upstream project, use the full commit ID and retain a human-readable version comment. Keep the existing Dependabot GitHub Actions schedule. [GitHub's secure use guidance](https://docs.github.com/en/actions/reference/security/secure-use#using-third-party-actions) describes the rationale for immutable action references.
- Verification: Repeat the external-reference inventory with local workflow calls excluded. Require full commit IDs for all external actions and inspect the Dependabot update diff. Verify the ordinary PR checks and the Pages build without publishing or granting extra permissions.

## Not verified

| Area | Why not verified | Evidence needed | How to get it |
| --- | --- | --- | --- |
| GitHub and npm enforcement | Metadata confirmed visibility only. The runbook is historical. | Current branch and tag protection, environment restrictions, reviewers, trusted publisher scope, disabled bypass tokens and account 2FA | Compare authorized read-only settings with `docs/runbook.md:45-55` for all three packages. Retain redacted results. |
| Security alerts and remaining dependencies | Local checks covered the declared override and configured update policy. | Current secret scanning and Dependabot status, resolved advisory list and release artifact inventory | Review the repository's private security dashboard and release evidence. Assess each advisory against actual imports, deployment and patched ranges. |
| Live site and downstream apps | No production probing or consumer environments in scope | Effective CSP, other headers, cookies, external content policies, provider rate controls, usage and authorization tests | Review redacted hosting configuration, normal response records and authorized consumer integration tests. |
| Review automation and costs | No review job or paid service invoked | Effective installed app permissions, action revision behavior, runner approvals, quotas and spend caps | Compare the installed app and provider policies with recent redacted job summaries. |
| Full platform behavior | Only focused local tests approved | Production framework and browser matrix results tied to this revision | Check independent CI for the exact merged state. No release run is needed for these local controls. |

## Checks without findings

- **History and snapshot.** Gitleaks 8.30.1 with `GOMAXPROCS=1`, full redaction and no verbose output. `gitleaks git --log-opts="--all" --redact=100 --timeout=90 .` reported 462 commits scanned and no matches after the refresh. `git rev-list --count --all` counted 463 reachable commits, 462 excluding merges. `gitleaks dir --redact=100 --timeout=90 .` on the isolated pre-install snapshot and `gitleaks stdin --redact=100` on the concurrently edited browser test reported no matches.
- **Dependencies.** Core declares no runtime dependencies. The two adapters declare core and framework peers. None of the three packages declares install lifecycle scripts. A static text inventory found SHA-512 integrity fields in 15 package-manager and 703 workspace resolution records. This checks presence only. `pnpm-workspace.yaml` permits esbuild's build script and denies sharp's. `.github/dependabot.yml` schedules weekly npm and monthly Actions updates.
- **Existing override.** `pnpm -r why css-what` found only 8.1.0 via Astro, SVGO and css-select. All three cited GitHub advisories list 8.1.0 as patched, [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) and [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff). This result applies to this workspace's resolution only.
- **Regression tests.** Node 26.13.0 and pnpm 12.9.1. An offline install lacked a cached tarball and the sandbox retry failed DNS. The permitted `pnpm install --frozen-lockfile --ignore-scripts --prefer-offline` retry reused 550 packages and downloaded zero. `pnpm test --maxWorkers=1 scripts/release/rules.test.ts packages/core/test/theme.test.ts packages/core/test/calendar.test.ts --reporter=verbose` passed 35/35, comprising 25 release, five theme and five calendar tests.

### Repository preservation

The STATUS verification at `5e5608b` predates this working tree. At the start, tracked edits covered the DateField browser test, SPEC, STATUS, runbook and core Calendar. Untracked files included the SUB-111 changeset and unit test, Next fixture instructions and two prior reports. The audit used a disposable export of HEAD with the binary diff and non-ignored untracked files applied. No source Git metadata or local credentials were copied. During the audit another process committed SUB-111 on top of `45585ff`. Compared with the initial snapshot, only SPEC, STATUS and the DateField browser test differed. The test switched from the end field to the start field. Refreshed the copy from `9de2c6d`, matched all tracked file contents, reran the history scan and repeated all 35 tests. The untracked Next fixture note was preserved. This report is the only audit write in the repository.

## Remediation log

Keep the findings as audited. Record later decisions, fixes and verification here.

| Finding | Status (fixed in code, mitigated, accepted, deferred) | Change and date | Notes |
| --- | --- | --- | --- |
| SEC-001 | Fixed in code | SUB-121, 2026-12-23 | All 34 external references use a full commit id with its version; each id matches its project's release tag. `scripts/ci/workflows.test.ts` refuses a tag and two versions of one action. CI and the Pages build passed with them (#216, `31efff5`). |
