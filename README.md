# Repo Revival

**Kiroween 2026 — Category: Resurrection.** A CLI that brings abandoned open-source repositories back to life: it analyzes a dead repo, produces a prioritized revival plan, and scaffolds the artifacts a new maintainer needs to restart it — locally, without pushing anything anywhere.

> Status: in active development, built with [Kiro](https://kiro.dev) (Kiro CLI). The spec, steering, and implementation in this repo are produced through Kiro sessions — see `KIRO-SESSIONS.md` for the session log and `PLAN.md` for scope.

## The problem

Thousands of useful open-source repos go quiet: the maintainer moves on, issues pile up, dependencies rot, CI breaks, and the README still promises a future that never came. A would-be adopter faces a wall of archaeology before they can even decide whether the repo is worth saving.

## What Repo Revival does

```
revive analyze <repo-url | local-path>   # abandonment signals: last commit, bus factor, deps, CI, docs (no GitHub API, no issue counts)
revive plan <repo-path>                  # prioritized, effort-sized revival plan (Markdown)
revive scaffold <repo-path>              # starter artifacts: README section, CONTRIBUTING, CI workflow, issue templates
revive report <repo-path>                # combined analysis + plan report (Markdown)
```

Principles:

- **Local-only, zero credentials.** No tokens, no pushing, no API calls that need auth. Everything runs on a local clone; the human reviews every artifact before anything leaves their machine.
- **Deterministic heuristics.** No LLM calls at runtime — signals come from git history, package manifests, and repo layout, so results are reproducible and free to run.
- **Honest scoring.** A repo that is truly dead says so; the plan says what is worth doing first and what is not worth doing at all.

## Install & Usage

### Installation

**Option 1: Global installation**
```bash
npm install -g .
```

**Option 2: Local usage with npx**
```bash
npx . analyze <repo-url>
```

**Option 3: Clone and run directly**
```bash
git clone https://github.com/kocredaka/repo-revival
cd repo-revival
node bin/revive.js analyze <repo-url>
```

### Quick Start

```bash
# Analyze a repository (local or remote)
revive analyze https://github.com/user/abandoned-repo
revive analyze ./local/repo

# Generate a prioritized revival plan
revive plan ./local/repo

# Scaffold revival artifacts (creates a copy by default)
revive scaffold ./local/repo

# Generate a combined report (analysis + plan)
revive report ./local/repo

# Use --json flag for machine-readable output
revive analyze ./local/repo --json
revive plan ./local/repo --json

# Scaffold with advanced options
revive scaffold ./local/repo --in-place --commit
revive scaffold ./local/repo --commit  # commits to local branch in copy
```

### Command Reference

#### `revive analyze <path-or-url>`
Analyze repository health and generate vitality score (0-100).

**Options:**
- `--json`: Output JSON instead of human-readable format

#### `revive plan <path-or-url>`
Generate prioritized revival plan from analysis.

**Options:**
- `--json`: Output JSON instead of Markdown

#### `revive scaffold <path-or-url>`
Scaffold revival artifacts (CI, docs, templates).

**Options:**
- `--in-place`: Write directly to repository (use with caution)
- `--commit`: Commit changes to local git branch (`revival/scaffold`)
- `--json`: Output JSON summary instead of human-readable

#### `revive report <path-or-url>`
Generate combined report (analysis + plan + scaffold manifest).

**Options:**
- `--json`: Output JSON instead of Markdown

#### Global Options
- `--help, -h`: Show help message
- `--version, -v`: Show version

### Example Output

**Analysis:** (real output — `revive analyze` on [colpick](https://github.com/josedvq/colpick-jQuery-Color-Picker), a jQuery plugin quiet since Dec 2017; see `DEMO-DRYRUN.md`)
```json
{
  "repository": {
    "type": "unknown",
    "path": ".scratch/colpick",
    "url": "https://github.com/josedvq/colpick-jQuery-Color-Picker"
  },
  "signals": {
    "recency": 3269,
    "cadence": 0,
    "busFactor": 1,
    "topContributorPercent": 63.23529411764706,
    "totalCommits": 68,
    "totalContributors": 14
  },
  "score": {
    "vitality": 16,
    "reasonCodes": ["INACTIVE_2Y", "LOW_CADENCE", "SINGLE_MAINTAINER", "NO_CI", "NO_TESTS", "STALE_DEPS", "NO_LOCKFILE"]
  }
}
```

**Plan (Markdown):**
```markdown
# Repository Revival Plan

## Priority Tasks

### P0 - Critical (Must Do)
- [P0] 🔴 L **Establish basic revival infrastructure**
  *Category*: infrastructure
  *Rationale*: Repository has been inactive for 108 months. Need to signal revival intent.
```

**Scaffold:**
Creates a copy with templates for:
- README revival status section
- CONTRIBUTING.md guidelines
- CI workflows (GitHub Actions)
- Issue and PR templates
- Code of Conduct

## Development

### Prerequisites
- Node.js ≥ 20.0.0
- Git ≥ 2.20.0

### Setup
```bash
git clone https://github.com/kocredaka/repo-revival
cd repo-revival
npm install
```

### Running Tests
```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage
```

### Project Structure
```
repo-revival/
├── bin/revive.js              # CLI entry point
├── src/                       # Source code (ESM modules)
│   ├── cli.js                # Command line interface
│   ├── gitutil.js            # Git operations
│   ├── analyze/              # Repository analysis
│   ├── plan/                 # Revival planning
│   ├── scaffold/             # Artifact scaffolding
│   └── report/               # Combined reporting
├── test/                     # Test suite
└── package.json             # Zero runtime dependencies
```

### Key Design Principles
1. **Zero runtime dependencies** - Uses only Node.js built-ins and git CLI
2. **Deterministic heuristics** - No LLM calls at runtime
3. **Local-only operations** - Never pushes or touches remotes
4. **Immutable by default** - Creates copies unless `--in-place` specified

## License

MIT — see `LICENSE`.

---

*Built with [Kiro](https://kiro.dev) during Kiroween 2026. See `KIRO-SESSIONS.md` for development history.*
