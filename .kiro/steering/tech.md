# Repo Revival - Technical Strategy

## Runtime Environment
- **Node.js**: ≥ 20.0.0 (ESM modules, built-in test runner)
- **Package Format**: ESM only
- **Dependencies**: Zero runtime dependencies
- **CLI Distribution**: Single executable `bin/revive.js`

## Architecture Principles
1. **Zero Runtime Dependencies**: Use only Node.js built-ins and git CLI subprocesses
2. **Pure Functions**: Deterministic heuristics for reproducible results
3. **Immutable Operations**: Never modify source repos without explicit `--in-place`
4. **Git Hygiene**: Shallow clones to temp dirs, never pollute source
5. **Test Isolation**: Synthetic fixtures, no external network calls

## Technical Stack

### Core Modules
```javascript
// Built-ins only
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Internal modules follow ESM import/export patterns
```

### Git Integration
- Use `git` CLI via `spawn()` with proper argument escaping
- No shell interpolation for security
- Timeout handling for long operations
- Shallow cloning to temporary directories

### File Operations
- Async file system operations
- Template embedding in source code (no external files)
- Diff generation using built-in utilities
- Copy operations with conflict detection

### Testing Strategy
- **Test Runner**: `node:test` (built-in)
- **Assertions**: `node:assert`
- **Fixtures**: Programmatically created synthetic "dead repos"
- **Coverage**: Node.js built-in coverage reporting
- **No Mocks**: Use real git operations on synthetic repos

## Security Considerations
1. **No Shell Injection**: Argument arrays, not string concatenation
2. **Path Sanitization**: Validate and sanitize all file paths
3. **Temporary Directory Management**: Use OS temp dirs with cleanup
4. **No Secrets**: No credential storage or API tokens
5. **Read-Only by Default**: Requires explicit flags for writes

## Performance Targets
- Analyze medium-sized repo (< 1000 commits): < 10 seconds
- Generate plan: < 1 second
- Scaffold artifacts: < 5 seconds
- Memory usage: < 100MB peak

## Compatibility Requirements
- **Operating Systems**: Linux, macOS, Windows (WSL/git bash)
- **Node Versions**: 20.0.0+
- **Git Versions**: 2.20.0+
- **File Systems**: Case-sensitive aware (Linux/macOS)

## Development Tools
- **Code Formatting**: Prettier (dev dependency only)
- **Linting**: ESLint (dev dependency only)
- **Type Checking**: JSDoc with @ts-check (no TypeScript runtime)
- **Git Hooks**: Husky (dev dependency only)

## Build & Distribution
- **Entry Point**: `bin/revive.js` with shebang
- **Package Structure**: Flat ESM modules
- **Bin Linking**: `npm link` for local development
- **No Compilation**: Pure JavaScript source