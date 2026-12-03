# Kiro Sessions — Repo Revival

> Run every command from `~/workspace/kiroween-2026/repo-revival/` unless noted.
> Binary: `~/workspace/kiroween-2026/dl/extracted/kirocli/bin/kiro-cli`
> (note: directory is `kirocli`, not `kiro-cli`).
> After EACH session: record usage in `CREDIT-LOG.md` and commit the result
> (one commit per session, message format below).

## S0 — Login + verify (parent step, no credits)

```bash
KIRO=~/workspace/kiroween-2026/dl/extracted/kirocli/bin/kiro-cli
$KIRO login --license free --use-device-flow
# → open the printed URL in a browser, sign in with the AWS Builder ID
#   (stokacc989@gmail.com), confirm the printed code. Keep the CLI running
#   until it reports success. See LOGIN-RESUME.md.
$KIRO whoami            # must show logged in
$KIRO chat --list-models  # record which free-tier models are offered
$KIRO profile            # record anything it shows (credits if present)
```

## S1 — Steering + spec (V3 spec mode, 1 invocation)

```bash
$KIRO chat --v3 --mode spec --no-interactive --trust-all-tools --trust-workspace "READ PLAN.md IN FULL FIRST. You are building 'Repo Revival' for the Kiroween 2026 hackathon (category Resurrection): a zero-dependency Node.js ESM CLI that analyzes abandoned open-source repos, writes a prioritized revival plan, and scaffolds restart artifacts locally — no pushing, no tokens, no runtime LLM calls. Create the Kiro steering files (.kiro/steering/product.md, tech.md, structure.md) and a full spec at .kiro/specs/repo-revival/requirements.md, design.md, tasks.md following Kiro spec format (requirements with acceptance criteria in EARS style; design with architecture, components, data flow, and testing strategy; tasks as small numbered implementation steps grouped by milestone M2/M3/M4 from PLAN.md). Scope is EXACTLY the v1 in PLAN.md sections 2-3: commands analyze/plan/scaffold/report, zero runtime deps, node:test tests with synthetic dead-repo fixtures. Do NOT write implementation code in this session — spec and steering only. When done, print a short summary of files created."
```

- Verify: `.kiro/steering/*.md` + `.kiro/specs/repo-revival/{requirements,design,tasks}.md` exist.
- If spec mode refuses headless or produces nothing: fall back to default mode with the same prompt minus `--mode spec`, instructing Kiro to write the same files via its file tools. Still genuine Kiro authorship — record the fallback in `CREDIT-LOG.md`.
- Commit: `docs: Kiro spec + steering for repo-revival (S1)`

## S2 — Implement: skeleton + `analyze` (1 invocation)

```bash
$KIRO chat --v3 --no-interactive --trust-all-tools --trust-workspace "READ .kiro/specs/repo-revival/tasks.md AND design.md FIRST. Implement ONLY the milestone-M2 tasks: project skeleton (package.json with bin 'revive', ESM, zero dependencies, Node >=20) plus the full 'analyze' command (bin/revive.js, src/cli.js, src/gitutil.js, src/analyze/*) exactly per the spec. Add node:test tests with a synthetic dead-repo fixture builder (test/fixtures.js). Run the tests and fix failures until green. Do NOT implement plan/scaffold/report yet. Print files changed + test results."
```

- Verify: `node --test` green; `node bin/revive.js analyze .` runs on this repo.
- Commit: `feat: CLI skeleton + analyze command (S2)`

## S3 — Implement: `plan` + `scaffold` (1 invocation)

```bash
$KIRO chat --v3 --no-interactive --trust-all-tools --trust-workspace "READ .kiro/specs/repo-revival/tasks.md AND design.md FIRST. Implement ONLY the milestone-M3 tasks: the 'plan' command (src/plan/*: prioritized P0/P1/P2 tasks with S/M/L effort + explicit not-doing list, Markdown render) and the 'scaffold' command (src/scaffold/*: copy-tree writer, embedded templates for README revival section, CONTRIBUTING.md, CI workflow, issue/PR templates, diff summary; scaffold NEVER writes in place without --in-place and NEVER pushes; --commit creates local branch revival/scaffold only). Add/extend node:test tests. Run the full suite green. Do NOT implement 'report' yet. Print files changed + test results."
```

- Verify: `node --test` green; scaffold on a fixture copy produces artifacts + diff summary; no repo mutated in place by default.
- Commit: `feat: plan + scaffold commands (S3)`

## S4 — Implement: `report` + polish + README (1 invocation)

```bash
$KIRO chat --v3 --no-interactive --trust-all-tools --trust-workspace "READ .kiro/specs/repo-revival/tasks.md AND design.md FIRST. Implement the milestone-M4 tasks: the 'report' command (src/report/*: combined analysis+plan+scaffold-manifest Markdown, plus --json), wire --help/--version/errors consistently in src/cli.js, update README.md install/usage to match the REAL implemented CLI (no aspirational claims), and add/extend tests so the whole suite is green. Run the full suite and fix failures. Print files changed + test results."
```

- Verify: `node --test` green; README commands actually work when copy-pasted.
- Commit: `feat: report command + README polish (S4)`

## S5 — Demo dry-run review (1 invocation)

```bash
$KIRO chat --v3 --no-interactive --trust-all-tools --trust-workspace "READ .kiro/specs/repo-revival/tasks.md AND PLAN.md section 5 FIRST. Do an end-to-end dry run: clone ONE small real public repo that has been quiet for 18+ months into .scratch/ (shallow clone, delete after), run analyze + plan + scaffold + report on it, and verify every output is correct and presentable. Fix any bugs you find (tests must stay green). Do NOT push, commit, or contact the repo owner. Write the exact demo command sequence + observed timings to DEMO-DRYRUN.md. Print the fix list + test results."
```

- Verify: `DEMO-DRYRUN.md` exists with real commands/timings; `.scratch/` removed or gitignored-empty.
- Commit: `docs: demo dry-run + fixes (S5)`

## S6 — Buffer (only if needed)

One extra invocation for fixes found after S5, or scope recovery if an earlier session under-delivered. Same flags; prompt references the failing task IDs from `tasks.md`. If unused, delete this section note and record "S6 unused" in `CREDIT-LOG.md`.

## Rules for every session

1. Never hand-write or hand-edit `.kiro/` — regenerate through Kiro.
2. Never spend a session on cosmetics; batch fixes into the next planned session.
3. After each session: update `CREDIT-LOG.md` (balance before/after if visible, else invocation count + model), run `node --test`, commit once.
4. If a session fails mid-way (timeout/error), resume with `--resume` in the same directory rather than restarting from scratch, and note it in the log.
5. Free-tier model note: prefer whatever `--list-models` shows as available on Free; if a model choice costs visibly more credits, prefer the cheaper coding-capable one and note the choice.
