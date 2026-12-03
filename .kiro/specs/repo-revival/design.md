# Repo Revival - Design Specification

## 1. Architecture Overview

### 1.1 System Architecture
Repo Revival follows a modular, pipeline-based architecture where data flows through sequential processing stages:

```
Input → Git Operations → Analysis → Planning → Scaffolding → Reporting → Output
```

### 1.2 Component Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                     CLI Interface Layer                      │
│  bin/revive.js ──┐ src/cli.js ──┐ src/gitutil.js            │
└──────────────────┴──────────────┴───────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────┐
│                    Analysis Layer                            │
│  src/analyze/repo.js ──┐ src/analyze/signals.js             │
│  src/analyze/health.js ─┘ src/analyze/deps.js               │
│  src/analyze/score.js                                       │
└─────────────────────────────────────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────┐
│                    Planning Layer                            │
│  src/plan/planner.js ──┐ src/plan/render.js                 │
└────────────────────────┴────────────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────┐
│                   Scaffolding Layer                          │
│  src/scaffold/templates.js ─┐ src/scaffold/writer.js        │
└─────────────────────────────┴───────────────────────────────┘
                               │
┌─────────────────────────────────────────────────────────────┐
│                    Reporting Layer                           │
│  src/report/report.js                                       │
└─────────────────────────────────────────────────────────────┘
```

## 2. Detailed Component Design

### 2.1 CLI Interface (src/cli.js)

**Responsibilities**:
- Parse command line arguments
- Route to appropriate command handler
- Format output (human-readable vs JSON)
- Manage exit codes

**Interface**:
```javascript
export async function runCLI(argv) {
  // Returns exit code
}

export function parseArgs(argv) {
  // Returns { command, args, options }
}

export function printHelp() {
  // Prints usage information
}
```

### 2.2 Git Utilities (src/gitutil.js)

**Responsibilities**:
- Safe git subprocess execution
- Temporary directory management
- Git repository operations (clone, log, blame, etc.)
- Error handling and timeout management

**Interface**:
```javascript
export async function cloneRepo(url, targetDir) {
  // Returns { success, error, path }
}

export async function getGitHistory(repoPath) {
  // Returns { commits, contributors, statistics }
}

export async function getFileTree(repoPath) {
  // Returns file listing with metadata
}
```

### 2.3 Analysis Components

#### 2.3.1 Repository Detection (src/analyze/repo.js)
```javascript
export async function detectRepoType(repoPath) {
  // Returns 'node', 'python', 'mixed', or 'unknown'
}

export function getRepoLayout(repoPath) {
  // Returns file presence map
}
```

#### 2.3.2 Git Signals (src/analyze/signals.js)
```javascript
export function calculateRecency(commits) {
  // Returns days since last commit
}

export function calculateCadence(commits) {
  // Returns commits per month over last year
}

export function calculateBusFactor(contributors) {
  // Returns bus factor score and metrics
}
```

#### 2.3.3 Health Detection (src/analyze/health.js)
```javascript
export function checkDocumentation(repoPath) {
  // Returns documentation presence and quality scores
}

export function checkCI(repoPath) {
  // Returns CI configuration detection
}

export function checkTests(repoPath) {
  // Returns test presence and structure
}
```

#### 2.3.4 Dependency Analysis (src/analyze/deps.js)
```javascript
export function analyzeNodeDeps(repoPath) {
  // Returns dependency staleness for Node.js
}

export function analyzePythonDeps(repoPath) {
  // Returns dependency staleness for Python
}
```

#### 2.3.5 Scoring (src/analyze/score.js)
```javascript
export function calculateVitalityScore(signals) {
  // Returns 0-100 score with reason codes
}

export function generateReasonCodes(signals) {
  // Returns array of descriptive reason codes
}
```

### 2.4 Planning Components

#### 2.4.1 Planner (src/plan/planner.js)
```javascript
export function generateRevivalPlan(analysis) {
  // Returns prioritized task list
}

export function prioritizeTasks(tasks) {
  // Returns P0/P1/P2 classification
}

export function estimateEffort(task) {
  // Returns S/M/L effort estimate
}
```

#### 2.4.2 Renderer (src/plan/render.js)
```javascript
export function renderPlanMarkdown(plan) {
  // Returns Markdown string
}

export function renderNotDoingList() {
  // Returns explicit exclusions list
}
```

### 2.5 Scaffolding Components

#### 2.5.1 Templates (src/scaffold/templates.js)
```javascript
export const TEMPLATES = {
  README_SECTION: `## Revival Status\n...`,
  CONTRIBUTING: `# Contributing\n...`,
  // etc.
};

export function getTemplate(name, context) {
  // Returns rendered template string
}
```

#### 2.5.2 Writer (src/scaffold/writer.js)
```javascript
export async function scaffoldRepo(sourcePath, targetPath, options) {
  // Returns diff summary
}

export async function generateDiff(sourcePath, targetPath) {
  // Returns diff statistics
}

export async function commitChanges(repoPath, message) {
  // Returns commit hash
}
```

### 2.6 Reporting Component (src/report/report.js)
```javascript
export async function generateReport(analysis, plan, scaffold) {
  // Returns combined report
}

export function formatReport(report, format) {
  // Returns formatted output (Markdown/JSON)
}
```

## 3. Data Flow

### 3.1 Analysis Flow
```
1. User input (URL/path)
2. Git clone/open
3. Repository type detection
4. Git history analysis
5. Health indicators check
6. Dependency analysis
7. Vitality scoring
8. Output formatting
```

### 3.2 Planning Flow
```
1. Analysis results input
2. Task generation based on signals
3. Priority assignment (P0/P1/P2)
4. Effort estimation (S/M/L)
5. "Not doing" list generation
6. Markdown rendering
```

### 3.3 Scaffolding Flow
```
1. Repository copy creation
2. Template selection based on repo type
3. Artifact writing
4. Diff generation
5. Optional git commit
6. Summary output
```

### 3.4 Data Structures

**Analysis Result**:
```javascript
{
  repository: {
    type: 'node' | 'python' | 'mixed' | 'unknown',
    path: string,
    url: string | null
  },
  signals: {
    recency: number, // days since last commit
    cadence: number, // commits/month
    busFactor: number,
    topContributorPercent: number
  },
  health: {
    hasReadme: boolean,
    hasLicense: boolean,
    hasContributing: boolean,
    hasCodeOfConduct: boolean,
    hasCI: boolean,
    hasTests: boolean
  },
  dependencies: {
    staleness: number, // 0-100
    lockfileAge: number | null, // days
    engineMismatch: boolean
  },
  score: {
    vitality: number, // 0-100
    reasonCodes: string[]
  }
}
```

**Plan Result**:
```javascript
{
  tasks: [
    {
      id: string,
      description: string,
      priority: 'P0' | 'P1' | 'P2',
      effort: 'S' | 'M' | 'L',
      rationale: string
    }
  ],
  notDoing: [
    {
      item: string,
      reason: string
    }
  ],
  generatedAt: string // ISO 8601
}
```

## 4. Testing Strategy

### 4.1 Test Architecture

#### 4.1.1 Fixture System (test/fixtures.js)
```javascript
export async function createTestRepo(config) {
  // Creates synthetic repository with controlled characteristics
}

export const FIXTURE_CONFIGS = {
  HEALTHY_NODE: { /* config for healthy Node.js repo */ },
  DEAD_PYTHON: { /* config for abandoned Python repo */ },
  // etc.
};
```

#### 4.1.2 Test Categories
- **Unit Tests**: Individual function testing with mocked dependencies
- **Integration Tests**: Module interaction testing with real git operations on fixtures
- **CLI Tests**: End-to-end command testing
- **Performance Tests**: Timing and resource usage validation

### 4.2 Test Coverage Requirements

**Minimum Coverage Targets**:
- Core analysis logic: 90%
- Git operations: 80%
- Template rendering: 85%
- CLI interface: 75%
- Error handling: 90%

### 4.3 Test Data Management

**Fixture Characteristics**:
- Controlled commit history (dates, authors, messages)
- Specific file presence/absence
- Configurable dependency states
- Reproducible across test runs

**Test Isolation**:
- Each test creates its own temporary repository
- Cleanup after each test
- No shared state between tests
- No external network dependencies

### 4.4 Performance Testing

**Benchmarks**:
- Analysis time for various repo sizes
- Memory usage during operations
- Disk I/O during scaffolding
- CLI startup time

## 5. Error Handling

### 5.1 Error Categories

**Recoverable Errors**:
- Git clone failures
- Missing files during analysis
- Permission issues
- Network timeouts (for URL cloning)

**Non-Recoverable Errors**:
- Invalid CLI arguments
- Missing git installation
- Insufficient permissions for required operations
- Corrupted repository data

### 5.2 Error Reporting
- Human-readable error messages
- Machine-readable error codes (for JSON output)
- Stack traces only in debug mode
- Suggested fixes where applicable

## 6. Configuration Management

### 6.1 Runtime Configuration
- Command-line arguments only
- No configuration files
- Environment variables for development only
- Sensible defaults with override options

### 6.2 Build Configuration
- package.json with zero runtime dependencies
- npm scripts for development tasks
- Node.js version requirement (≥20.0.0)
- ESM module specification

## 7. Security Considerations

### 7.1 Input Validation
- Sanitize all file paths
- Validate git URLs before cloning
- Check argument boundaries and types
- Prevent directory traversal attacks

### 7.2 Process Security
- No shell interpolation in git commands
- Timeout all external processes
- Limit resource usage (memory, disk)
- Clean up temporary files

### 7.3 Data Security
- No credential storage
- No API token usage
- No sensitive data logging
- No external data transmission