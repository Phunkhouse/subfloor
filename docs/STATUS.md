# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-42 (scope approved by the owner, 2026-12-02; branch `feat/dialog-enter-token`): a public token for a modal's slide, `--sf-dialog-enter-from`; `none` fades only, for Santana's full-screen print preview. `0.5.0` is released.

## State

- `0.5.0` is on npm and `latest` for all three packages, from `8e56414` (#61), with provenance and tags. Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46889595735) passed. In it: SUB-40 (`sf:closed`, `returnFocus`), SUB-39 (a dialog reopened right after closing stays open) and SUB-37 (a menu no longer scrolls the page under a fixed bar); all three are Done. Installing it from npm in a consuming project has not been checked; Santana's SAN-38 is the first.
- Not released yet, on `main`: SUB-38 (#62, `0bd0305`), a patch: the switch, the segmented fade and the calendar's arrows follow right to left in Next.js builds (no `:dir()` the build breaks; the switch's knob moves by `margin-inline-start`). SUB-38 is Done.
- SUB-42 on this branch, checked locally (below): the token in `tokens.css`, used by the centred modal in `dialog.css` (sidepanels and sheets keep theirs); `dialog-motion.spec.ts`; the Modal page snippet, a consumer-rules line, a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-42 PR, with CI green.
2. The next release (the owner's word): SUB-38 and SUB-42 (`0.6.0`, as SUB-42 is a minor).
3. Runbook step 7: install a release in one consuming project and run its checks (Santana's SAN-38).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `feat/dialog-enter-token` at `40a3342`, 2026-12-02, macOS: `pnpm verify` (92 unit tests); `dialog-motion.spec.ts`, `dialog.spec.ts`, `swipe.spec.ts` and `mobile-nav.spec.ts` on five projects, port 4392: 368 passed, 32 skipped. The rest of the suite is left to CI. On `fix/dir-in-next` (#62): `pnpm test:next` 83 passed, `pnpm verify` (92), choices, segmented and date-field specs on five projects (631 passed); CI passed on `1998e47`, merged as `0bd0305`.

Before that: `0.5.0` released from `8e56414`, every job of its release run passed; npm shows `0.5.0` as `latest`, and the tags point at `8e56414`.
