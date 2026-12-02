# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-45 (scope approved by the owner, 2026-12-02; branch `feat/snackbar-action-then`): a snackbar's action with `then: 'stay'` or `'close'`, keeping focus in the snackbar when the action goes, for Santana's undo (SAN-39). `0.5.0` is released.

## State

- `0.5.0` is on npm and `latest` for all three packages, from `8e56414` (#61), with provenance and tags. Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46889595735) passed. In it: SUB-40 (`sf:closed`, `returnFocus`), SUB-39 (a dialog reopened right after closing stays open) and SUB-37 (a menu no longer scrolls the page under a fixed bar); all three are Done. Installing it from npm in a consuming project has not been checked; Santana's SAN-38 is the first.
- Not released yet, on `main`: SUB-38 (#62, `0bd0305`), a patch: the switch, the segmented fade and the calendar's arrows follow right to left in Next.js builds (no `:dir()` the build breaks; the switch's knob moves by `margin-inline-start`). SUB-38 is Done.
- Not released yet, on `main`: SUB-42 (#63, `a69aba3`), a minor: the token `--sf-dialog-enter-from` (`none` fades only). SUB-42 is Done.
- Not released yet, on `main`: SUB-44 (#64, `f7cf026`), a patch: a snackbar's words changed in place are announced once more. SUB-44 stays in Review until released.
- Not released yet, on `main`: SUB-43 (#65, `d4685bd`), a minor: `timeout={Infinity}` keeps a snackbar until closed. SUB-43 stays in Review until released.
- SUB-45 on this branch, checked locally (below): `then` on the snackbar's action in `snackbar.ts` (`stay`: the action goes, focus on ×; `close`: reason `action`); React passes it through; demos (plain, React cart); four R-26 tests; SPEC R-26, consumer rules, a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-45 PR, with CI green.
2. The next release (the owner's word): SUB-38, SUB-42, SUB-44, SUB-43 and SUB-45 (`0.6.0`). SUB-44, SUB-43 and SUB-45 are Done only once released.
3. Runbook step 7: install a release in one consuming project and run its checks (Santana).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `feat/snackbar-action-then`, 2026-12-02, macOS, port 4392: `pnpm verify` on `5f0a52b` (92 unit tests); `snackbar.spec.ts` on five projects: 113 passed, 2 failed in WebKit and mobile WebKit (the `'close'` test: WebKit does not focus a clicked button, so focus had nowhere to go back to); the test now focuses the opener first, as the R-26 Escape test does, and then 115 passed. The rest of the suite is left to CI. On `feat/snackbar-stays` (#65): `pnpm verify` (92) and `snackbar.spec.ts` on five projects (95 passed); CI passed, merged as `d4685bd`.

Before that: `0.5.0` released from `8e56414`, every job of its release run passed; npm shows `0.5.0` as `latest`, and the tags point at `8e56414`.
