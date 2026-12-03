# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

None in progress. `0.8.1` is released; the owner picks the next task from the Vikunja queue.

## State

- `0.8.1` is on npm and `latest` for all three packages, from `18862f4` (#78), with provenance and tags (`@subfloor/core@0.8.1`, `@subfloor/react@0.8.1`, `@subfloor/astro@0.8.1`). [Its release run](https://github.com/Phunkhouse/subfloor/actions/runs/47139929063) passed. Installing it from npm in a consuming project has not been checked.
- Released since `0.7.0`, none breaking:
  - `0.8.0` (#76): a dialog removed while open gives focus back only when it is lost, and `sf:closed` is sent on removal too (SUB-48, #75); the scroll lock pins the body only with a classic scrollbar, so iOS Safari no longer jumps to the top when a modal opens (SUB-49, #74, decision 0021; checked on the owner's iPhone, iOS version not given).
  - `0.8.1`: a dialog the user closes that the page removes while it is still closing no longer takes focus back to its opener (SUB-48 follow-up, #77, found by Santana on `0.8.0`).
- SUB-48 and SUB-49 are Done. Santana's happy-dom test and "S9" e2e are the confirmation of the `0.8.1` fix on their side: in this repository only a plain-script test reproduced the order Santana saw; the React "closed, then removed" cases pass on `0.8.0` too.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. Runbook step 7: install `0.8.1` in one consuming project and run its checks (Santana, whose SidePanel can now use `inlineAt`, header actions and the removal rule).
2. The owner picks the next task.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.8.1` on `18862f4`, 2026-12-03: every job of its release run passed; `npm view` shows `0.8.1` as `latest` for core, react and astro; the tags point at `18862f4`. Before it, CI passed in every job on #77's last commit (`f80dfce`).

`0.8.0` on `c820761`: its release run passed, `latest` on npm, tags on `c820761`.
