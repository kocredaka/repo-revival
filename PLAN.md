# Repo Revival — Build Plan (pre-Kiro prep)

> This plan is PREP work written before Kiro login. It is INPUT to the Kiro
> spec session (S1), not a substitute for it. The authoritative spec lives in
> `.kiro/specs/repo-revival/` once Kiro generates it. If Kiro's spec disagrees
> with this plan, the spec wins and this file gets a correction note.

## 1. Concept (Kiroween category: Resurrection)

**One-liner:** a CLI that revives abandoned open-source repos — analyze the
corpse, write the revival plan, scaffold the restart.

**Resurrection fit:** the "dead thing" is an abandoned repo; the CLI performs
the resurrection ritual (diagnosis → plan → restart artifacts) instead of
letting the repo stay buried. The demo revives a real quiet repo on camera.

## 2. Scope — v1 (must fit 50 free Kiro credits + deadline 5 Dec 2026 05:00 WIB)

### Commands

| Command | Input | Output |
|---|---|---|
| `revive analyze <url\|path>` | git URL (cloned shallow to temp) or local path | JSON + human summary: last-commit age, commit cadence, bus factor (distinct committers, top-heavy share), open issue/PR counts (from local `.git` only if present — no API), dependency staleness (manifest vs. registry NOT called; staleness = pinned versions vs. declared engines + lockfile age), CI presence (workflows dir), docs presence (README/LICENSE/CONTRIBUTING/CODE_OF_CONDUCT), test presence, vitality score 0–100 with reason codes |
| `revive plan <path>` | analyzed repo | Prioritized Markdown plan: P0/P1/P2 tasks with effort sizes (S/M/L), ordered by "restart value"; includes explicit NOT-doing list |
| `revive scaffold <path>` | repo path | Writes starter artifacts into a COPY (never in place without `--in-place`): README "revival status" section, CONTRIBUTING.md, GitHub Actions CI workflow (node or python, detected), issue/PR templates, `.gitignore` sanity additions. Prints a diff summary; never commits unless `--commit` (local branch `revival/scaffold`, no push, no remote ops) |
| `revive report <path>` | repo path | Single Markdown report = analysis + plan + scaffold manifest; `--json` for machine output |

### Non-goals (v1)

- No pushing, no PR creation, no GitHub API calls, no tokens.
- No LLM calls at runtime (deterministic heuristics only; reproducible, free).
- No dependency auto-upgrades (report only; upgrades are maintainer decisions).
- No GUI/web UI. CLI only.

### Tech choices (proposed; Kiro spec may adjust)

- **Runtime:** Node.js ≥ 20, ESM, zero runtime dependencies (only `node:` built-ins + `git` CLI subprocess). Single distributable: `bin/revive.js` + `src/`.
- **Tests:** `node:test` + `node:assert` (no test framework dependency). Fixtures: synthetic "dead repo" built by a test helper (git init + backdated commits).
- **Why zero-dep:** installs instantly, demo-proof, no supply-chain risk, runs in any sandbox.

## 3. Architecture (proposed)

```
bin/revive.js            # thin entry: arg parsing, dispatch
src/
  cli.js                 # command wiring, exit codes, --json/--help
  gitutil.js             # safe git subprocess wrapper (no shell interpolation)
  analyze/
    repo.js              # clone-or-open, layout detection (node/python/mixed/unknown)
    signals.js           # git history signals (recency, cadence, bus factor)
    health.js            # docs/CI/tests/license detection
    deps.js              # manifest staleness heuristics
    score.js             # vitality score + reason codes
  plan/
    planner.js           # signal → prioritized tasks + effort + not-doing list
    render.js            # Markdown rendering
  scaffold/
    templates.js         # embedded templates (README section, CONTRIBUTING, CI, issue templates)
    writer.js            # copy-tree + write + diff summary + optional local branch/commit
  report/
    report.js            # combined report assembly
test/
  fixtures.js            # synthetic dead-repo builder
  *.test.js              # one file per module area
```

## 4. Milestones

| # | Milestone | Kiro session | Done when |
|---|---|---|---|
| M1 | Steering + spec in `.kiro/` | S1 | `.kiro/steering/*.md` + `.kiro/specs/repo-revival/{requirements,design,tasks}.md` exist, authored by Kiro |
| M2 | Skeleton + `analyze` | S2 | `revive analyze` runs on fixture + a real public repo; tests pass |
| M3 | `plan` + `scaffold` | S3 | plan renders; scaffold writes copy + diff summary; `--commit` makes local branch only |
| M4 | `report` + polish + README | S4 | report renders; README install/usage true; `node --test` green |
| M5 | Demo dry-run | S5 | end-to-end on a real quiet repo, recorded commands + timings; fix list closed or triaged |
| M6 | (parent, out of scope here) | — | push to public GitHub repo, video <3 min, Devpost submit |

## 5. Demo story (for the video, later — parent's scope)

1. Pick a real quiet repo (small, MIT-licensed, last commit >18 months ago).
2. `revive analyze` → vitality score + reason codes on screen.
3. `revive plan` → prioritized plan.
4. `revive scaffold` → artifacts appear; show the diff summary.
5. Close: "dead repo → restart kit in under a minute, no tokens, no push."

## 6. Credit budget (50 free credits/month, reset 1 Dec)

- Planned Kiro invocations: **6** (S1 spec + S2/S3/S4 implementation + S5 review + 1 buffer).
- Cost per invocation is UNKNOWN until S1 runs (FAQ: one spec-task execution costs >1 credit). After S1, record actual usage in `CREDIT-LOG.md` and re-plan: if burn rate projects past 50 before M4, shrink scope (drop `report --json`, drop python detection) rather than buying anything.
- Never re-run a session for cosmetics. Batch fixes into the next planned session.
- If the 4,000-credit request is approved later (Didit = user-only, out of scope here), the buffer session expands — but the plan must succeed on 50 alone.

## 7. Risks

| Risk | Mitigation |
|---|---|
| CLI not logged in (current blocker) | `LOGIN-RESUME.md` — parent runs device flow via browser task |
| Spec mode mechanics differ from docs | S1 prompt tells Kiro to write spec files directly if `/spec` flow isn't available headless; still genuine Kiro authorship |
| Credit burn higher than expected | Measure after S1; shrink scope; batch fixes |
| Push path blocked (no `gh` auth, SSH blocked) | Parent's gap: needs GitHub PAT via Secure Vault; repo stays local + clean until then |
| "Insufficient use of Kiro" disqualification | ALL spec/steering/code via Kiro sessions; this prep file is planning input only; `.kiro/` never hand-written |

## 8. Repo hygiene rules

- Identity: repo-local `kocredaka <kocredaka@users.noreply.github.com>` only. Never the user's real name.
- `.kiro/` committed, never gitignored.
- No secrets in repo. No tokens. No credentials.
- Commit messages: conventional-ish (`feat:`, `docs:`, `chore:`), one logical change per commit.
