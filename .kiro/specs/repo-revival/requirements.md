# Repo Revival - Requirements Specification

## 1. Introduction

### 1.1 Purpose
This document specifies the requirements for Repo Revival v1, a zero-dependency Node.js CLI for analyzing abandoned open-source repositories and generating revival plans and artifacts.

### 1.2 Scope
Version 1 includes four commands: `analyze`, `plan`, `scaffold`, and `report`. All operations are local-only with zero runtime dependencies, using only Node.js built-ins and git CLI subprocesses.

### 1.3 Constraints
- No external API calls (GitHub, npm, etc.)
- No runtime LLM calls
- No pushing to remotes
- Zero runtime dependencies (Node.js built-ins only)
- MIT licensed

## 2. Functional Requirements

### 2.1 Command: `revive analyze`

**FR-ANALYZE-001**: When the user runs `revive analyze <url|path>`, the system SHALL clone (if URL) or open (if local path) the repository.

**Acceptance Criteria**:
- [ ] For git URLs: perform shallow clone to temporary directory
- [ ] For local paths: use existing directory
- [ ] Handle clone failures with meaningful error messages
- [ ] Clean up temporary directories on completion or error

**FR-ANALYZE-002**: The system SHALL analyze git history signals including last commit age, commit cadence, and bus factor.

**Acceptance Criteria**:
- [ ] Calculate days since last commit
- [ ] Compute commit frequency (commits/month over last year)
- [ ] Determine bus factor (number of committers responsible for 80% of commits)
- [ ] Identify top contributor percentage

**FR-ANALYZE-003**: The system SHALL detect repository health indicators including documentation, CI, tests, and license presence.

**Acceptance Criteria**:
- [ ] Detect README.md presence and size
- [ ] Detect LICENSE file presence and type (MIT, Apache, etc.)
- [ ] Detect CONTRIBUTING.md and CODE_OF_CONDUCT.md
- [ ] Detect CI configuration (.github/workflows/, .travis.yml, etc.)
- [ ] Detect test directory structure

**FR-ANALYZE-004**: The system SHALL analyze dependency staleness for Node.js and Python projects.

**Acceptance Criteria**:
- [ ] For package.json: check pinned version vs Node.js engines requirement
- [ ] For package-lock.json: check file age
- [ ] For requirements.txt: check pinned versions
- [ ] For pyproject.toml: check dependency sections
- [ ] Generate staleness score (0-100)

**FR-ANALYZE-005**: The system SHALL compute a vitality score (0-100) with reason codes.

**Acceptance Criteria**:
- [ ] Score based on weighted signals (recency, cadence, bus factor, docs, CI, deps)
- [ ] Generate descriptive reason codes (e.g., "NO_CI", "STALE_DEPS", "SINGLE_MAINTAINER")
- [ ] Output score in JSON and human-readable formats

**FR-ANALYZE-006**: The system SHALL output analysis results in both JSON and human-readable formats.

**Acceptance Criteria**:
- [ ] Default: human-readable summary to stdout
- [ ] With `--json`: machine-readable JSON to stdout
- [ ] Include all calculated signals and scores
- [ ] Format dates in ISO 8601 for JSON, relative for human

### 2.2 Command: `revive plan`

**FR-PLAN-001**: When the user runs `revive plan <path>`, the system SHALL generate a prioritized revival plan.

**Acceptance Criteria**:
- [ ] Take analysis output as input (or re-analyze if needed)
- [ ] Generate P0/P1/P2 priority levels
- [ ] Assign effort estimates (S/M/L)
- [ ] Order tasks by "restart value" (impact/effort ratio)

**FR-PLAN-002**: The plan SHALL include an explicit "not doing" list.

**Acceptance Criteria**:
- [ ] List common requests that are out of scope (dependency upgrades, API integrations, etc.)
- [ ] Explain rationale for exclusions
- [ ] Reference non-goals from documentation

**FR-PLAN-003**: The system SHALL output the plan in Markdown format.

**Acceptance Criteria**:
- [ ] Structured Markdown with headers and lists
- [ ] Clear priority labels and effort estimates
- [ ] Readable by both humans and Markdown parsers
- [ ] Include timestamp and version information

### 2.3 Command: `revive scaffold`

**FR-SCAFFOLD-001**: When the user runs `revive scaffold <path>`, the system SHALL create a copy of the repository (never modify in place without `--in-place`).

**Acceptance Criteria**:
- [ ] Default: copy to `<original>-revival` directory
- [ ] With `--in-place`: operate on original (with confirmation)
- [ ] Preserve git history in copies
- [ ] Handle copy failures gracefully

**FR-SCAFFOLD-002**: The system SHALL write starter artifacts based on repository type.

**Acceptance Criteria**:
- [ ] Add "Revival Status" section to README.md
- [ ] Create CONTRIBUTING.md if missing
- [ ] Add GitHub Actions CI workflow based on project type (Node.js/Python)
- [ ] Add issue and PR templates to .github/ directory
- [ ] Update .gitignore with common patterns if needed

**FR-SCAFFOLD-003**: The system SHALL generate a diff summary of changes.

**Acceptance Criteria**:
- [ ] Show added/modified files list
- [ ] Provide file count and line count statistics
- [ ] Output in human-readable format
- [ ] With `--json`: output machine-readable diff summary

**FR-SCAFFOLD-004**: With `--commit`, the system SHALL create a local git branch with changes.

**Acceptance Criteria**:
- [ ] Create branch `revival/scaffold`
- [ ] Commit all scaffolded artifacts
- [ ] Never push to remote
- [ ] Provide branch name and commit hash in output

### 2.4 Command: `revive report`

**FR-REPORT-001**: When the user runs `revive report <path>`, the system SHALL generate a combined report of analysis, plan, and scaffold manifest.

**Acceptance Criteria**:
- [ ] Include analysis summary
- [ ] Include full prioritized plan
- [ ] Include scaffold artifact manifest
- [ ] Single Markdown document output

**FR-REPORT-002**: With `--json`, the system SHALL output machine-readable JSON.

**Acceptance Criteria**:
- [ ] JSON structure matching command outputs
- [ ] Include all analysis data
- [ ] Include plan tasks array
- [ ] Include scaffold manifest array

## 3. Non-Functional Requirements

### 3.1 Performance

**NFR-PERF-001**: The `analyze` command SHALL complete in under 30 seconds for repositories with < 1000 commits.

**NFR-PERF-002**: The `plan` command SHALL complete in under 5 seconds.

**NFR-PERF-003**: The `scaffold` command SHALL complete in under 10 seconds.

**NFR-PERF-004**: Memory usage SHALL not exceed 100MB for any operation.

### 3.2 Reliability

**NFR-REL-001**: The system SHALL handle malformed git repositories without crashing.

**NFR-REL-002**: The system SHALL provide meaningful error messages for common failure modes.

**NFR-REL-003**: The system SHALL clean up temporary directories on both success and error.

### 3.3 Security

**NFR-SEC-001**: The system SHALL NOT use shell interpolation for git commands.

**NFR-SEC-002**: The system SHALL validate and sanitize all file paths.

**NFR-SEC-003**: The system SHALL NOT store or transmit credentials or API tokens.

### 3.4 Compatibility

**NFR-COMP-001**: The system SHALL run on Node.js 20.0.0 and above.

**NFR-COMP-002**: The system SHALL work with git 2.20.0 and above.

**NFR-COMP-003**: The system SHALL support Linux, macOS, and Windows (via WSL/git bash).

## 4. Constraints

### 4.1 Technical Constraints

**CONST-TECH-001**: Zero runtime dependencies beyond Node.js built-ins.

**CONST-TECH-002**: ESM modules only, no CommonJS.

**CONST-TECH-003**: No external network calls during normal operation.

**CONST-TECH-004**: Deterministic heuristics only, no LLM/ML models.

### 4.2 Operational Constraints

**CONST-OPS-001**: Local operations only, no pushing to remotes.

**CONST-OPS-002**: Read-only by default, requires explicit flags for writes.

**CONST-OPS-003**: MIT license for all code.

## 5. Quality Attributes

### 5.1 Usability
- Clear command help and error messages
- Progress indicators for long operations
- Consistent output formatting
- Sensible defaults with override options

### 5.2 Maintainability
- Modular architecture with clear separation of concerns
- Comprehensive test coverage
- Documented heuristics and algorithms
- Zero external dependencies for easier maintenance

### 5.3 Portability
- Works across major operating systems
- Compatible with standard git installations
- No platform-specific dependencies

### 5.4 Reproducibility
- Deterministic algorithms produce same output for same input
- No randomness in scoring or planning
- Versioned heuristics for future reference