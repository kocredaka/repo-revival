# Demo Dry Run — Repo Revival (S5)

**Date:** 24 Nov 2026 ~02:56–03:00 WIB (2026-11-23T19:56–20:00Z)
**Run by:** agent (S5 completion work — Kiro chat was quota-blocked, see CREDIT-LOG.md)
**Demo repo:** [josedvq/colpick-jQuery-Color-Picker](https://github.com/josedvq/colpick-jQuery-Color-Picker)
- Lightweight jQuery color-picker plugin, MIT license, 300 stars, 94 forks, 12 open issues
- Created 2013-08-27, last push **2017-12-11** (~9 years quiet), 154 KB, 68 commits, 14 contributors
- Chosen because: small (fast clone), MIT, clearly dead (>18 months), real user-facing library

## Command sequence (exact, from `~/workspace/kiroween-2026/repo-revival/`)

```bash
# 1. Analyze straight from the URL (tests the clone-to-temp path)
node bin/revive.js analyze https://github.com/josedvq/colpick-jQuery-Color-Picker
# 2. Clone locally for the remaining commands (full clone; repo is 154 KB)
git clone --quiet https://github.com/josedvq/colpick-jQuery-Color-Picker .scratch/colpick
# 3. Analyze the local copy as JSON (flag AFTER the path — exercises the S5 flag fix)
node bin/revive.js analyze .scratch/colpick --json
# 4. Prioritized revival plan
node bin/revive.js plan .scratch/colpick
# 5. Scaffold restart artifacts into a copy (source untouched)
node bin/revive.js scaffold .scratch/colpick
# 6. Combined report
node bin/revive.js report .scratch/colpick
```

All commands were run from the repo root. The `.scratch/` directory is gitignored;
the clone and the scaffold copy were deleted after the run.

## Timings (final build, after fixes)

| Command | Time | Notes |
|---|---|---|
| `analyze <url>` | ~4.1 s | includes depth-200 clone |
| `analyze <local> --json` | ~0.2 s | |
| `plan` | ~0.9 s | |
| `scaffold` | ~1.0 s | copy mode |
| `report` | ~1.3 s | |
| **Total, end to end** | **~7.5 s** | plus narration; comfortably fits a <3 min video |

## Observed outputs (all presentable)

- **Vitality 16/100** (Critically Abandoned), identical for URL and local analysis.
- **Reason codes:** INACTIVE_2Y, LOW_CADENCE, SINGLE_MAINTAINER, NO_CI, NO_TESTS, STALE_DEPS, NO_LOCKFILE — all rendered as full descriptions in human output.
- **Signals:** last commit 3269 days ago, cadence 0.0/month, bus factor 1, top contributor 63% (local, all branches) / 60% (URL, default branch only — see limitations).
- **Plan:** 2× P0, 4× P1, 2× P2 tasks with S/M/L effort + rationale, plus an explicit Not Doing list.
- **Scaffold:** 8 templates applied (README.revival.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md, .gitignore.additions, bug/feature issue templates, PR template, CI workflow), diff summary 9 added / 0 modified. Source repo `git status` clean afterwards.
- **Report:** executive summary + analysis + **full revival plan tasks** (was empty before the fix) + next steps.
- **Tests:** `node --test` → **78/78 pass** (71 pre-existing + 7 new regression tests).

## Defects found during this dry run — all fixed in this session

| # | Defect | Where | Fix |
|---|---|---|---|
| F1 | Top contributor shown as 6324% / 10000% (`* 100` on a value that is already 0–100) | `src/cli.js`, `src/report/report.js` | Print the percent value directly |
| F2 | Reason codes INACTIVE_2Y / LOW_CADENCE / SINGLE_MAINTAINER printed raw (no description entry) | both renderers' `formatReasonCode` maps | Added all codes emitted by `score.js` |
| F3 | `analyze <url>` cloned `--depth 1`, so every URL analysis saw exactly 1 commit (bus factor always 1, top contributor always 100%) | `src/gitutil.js` `cloneRepo` | Clone `--depth 200`; `signals.historyCapped=true` when a repo hits the cap, with a footnote in human output |
| F4 | Dependency "staleness" is actually a freshness score (0 = very stale), but the display labelled it Staleness with the ✅/❌ direction inverted | both renderers | Label is now "Dependency freshness", emoji direction fixed (≥60 ✅, ≥30 ⚠️, else ❌). The JSON field name `staleness` is unchanged for compatibility |
| F5 | Report's "Full Revival Plan" section was always empty (`plan.render` does not exist on the plan object) | `src/report/report.js` | New `formatPlanSection()` renders P0/P1/P2 + Not Doing from the plan object |
| F6 | Placeholder URLs in generated output (`yourusername`, bare `github.com/repo-revival`) | `src/report/report.js`, `src/plan/render.js`, `README.md` | All now `https://github.com/kocredaka/repo-revival` — **assumes the M6 push creates that repo; verify at push time** |

## Regression tests added (7)

- `test/gitutil.test.js`: clone preserves full history (fixture repo via `file://`, commit counts equal — fails on `--depth 1`).
- `test/cli.test.js` "Flag position": `--json` after the path for analyze / plan / report / scaffold (4 tests).
- `test/cli.test.js`: top-contributor percent shows `100%`, never `10000%`.
- `test/cli.test.js`: report markdown contains the P0 tasks + Not Doing list.

## Known limitations (not fixed — documented, not hidden)

- **Repo type UNKNOWN for manifest-less JS repos.** Type detection only recognizes `package.json` / Python manifests. colpick (2013-era jQuery plugin, no package.json) reports `unknown`, and the plan suggests clarifying the stack. Honest per the spec; widening detection is a post-deadline idea, not a demo blocker.
- **URL clone is default-branch only, depth-capped at 200.** Signals for a URL analysis come from the default branch's most recent 200 commits; a local full clone sees all branches. On colpick this shows as 60% vs 63% top contributor — same verdict (16/100) either way. Repos with >200 commits get `historyCapped: true` in JSON + a footnote in human output.
- **No GitHub API.** Open-issue counts and stars are never fetched (local-only by design). The README no longer claims issue data.

## Demo script for the video (from PLAN.md §5)

1. `revive analyze https://github.com/josedvq/colpick-jQuery-Color-Picker` → vitality 16/100 on screen.
2. `revive plan` (local clone) → prioritized P0/P1/P2 plan.
3. `revive scaffold` → artifacts appear; show the diff summary (9 files added, source untouched).
4. Close: "dead repo → restart kit in under a minute, no tokens, no push."
