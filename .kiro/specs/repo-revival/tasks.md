# Repo Revival - Implementation Tasks

## Milestone M2: Skeleton + `analyze`

**Goal**: `revive analyze` runs on fixture + a real public repo; tests pass

### M2.1 Project Setup
1. Create package.json with zero runtime dependencies, ESM module type, bin entry
2. Create bin/revive.js with shebang and CLI dispatch stub
3. Set up test directory with node:test configuration
4. Create test/fixtures.js for synthetic repo creation
5. Add .gitignore for node_modules and fixtures

### M2.2 Core Infrastructure
6. Implement src/cli.js with basic argument parsing and help text
7. Implement src/gitutil.js with safe git subprocess execution
8. Add error handling and timeout management to git operations
9. Create temporary directory management utilities
10. Implement repository cloning from URLs

### M2.3 Analysis - Repository Detection
11. Create src/analyze/repo.js for repository type detection
12. Implement detection for Node.js projects (package.json)
13. Implement detection for Python projects (requirements.txt, pyproject.toml)
14. Add mixed/unknown type handling
15. Write tests for repo type detection with fixtures

### M2.4 Analysis - Git Signals
16. Create src/analyze/signals.js for git history analysis
17. Implement last commit age calculation (days since)
18. Implement commit cadence analysis (commits/month over last year)
19. Implement bus factor calculation (contributor distribution)
20. Add top contributor percentage analysis
21. Write tests for git signal calculations

### M2.5 Analysis - Health Detection
22. Create src/analyze/health.js for documentation and infrastructure
23. Implement README.md detection and size checking
24. Implement LICENSE file detection and type identification
25. Add CONTRIBUTING.md and CODE_OF_CONDUCT.md detection
26. Implement CI configuration detection (.github/workflows/, etc.)
27. Implement test directory and file detection
28. Write tests for health detection

### M2.6 Analysis - Dependencies
29. Create src/analyze/deps.js for dependency analysis
30. Implement Node.js dependency staleness (package.json vs engines)
31. Add package-lock.json age analysis
32. Implement Python dependency analysis (requirements.txt)
33. Add pyproject.toml dependency detection
34. Calculate overall dependency staleness score (0-100)
35. Write tests for dependency analysis

### M2.7 Analysis - Scoring
36. Create src/analyze/score.js for vitality scoring
37. Implement weighted scoring algorithm based on all signals
38. Add reason code generation (NO_CI, STALE_DEPS, etc.)
39. Create vitality score normalization (0-100)
40. Write tests for scoring algorithm

### M2.8 Analysis Integration
41. Create main analysis orchestration function
42. Integrate all analysis modules into cohesive pipeline
43. Add JSON output formatting for analyze command
44. Add human-readable output formatting
45. Implement --json flag handling
46. Write integration tests for full analyze command
47. Test analyze on synthetic fixtures
48. Test analyze on a real public repo (shallow clone)

### M2.9 Testing Infrastructure
49. Expand test/fixtures.js with more configuration options
50. Add performance test for analyze command
51. Ensure all tests pass with node --test
52. Add test coverage reporting setup

## Milestone M3: `plan` + `scaffold`

**Goal**: plan renders; scaffold writes copy + diff summary; `--commit` makes local branch only

### M3.1 Planning Module
53. Create src/plan/planner.js for task generation
54. Implement mapping from analysis signals to revival tasks
55. Add priority assignment algorithm (P0/P1/P2)
56. Implement effort estimation (S/M/L based on task complexity)
57. Create task ordering by "restart value" (impact/effort)
58. Add explicit "not doing" list generation
59. Write tests for planning algorithms

### M3.2 Plan Rendering
60. Create src/plan/render.js for Markdown output
61. Implement plan template with sections:
   - Executive summary
   - Priority tasks (P0/P1/P2)
   - Effort estimates
   - "Not doing" list
   - Generated timestamp
62. Add Markdown formatting helpers
63. Write tests for plan rendering

### M3.3 Plan Command Integration
64. Integrate plan command into src/cli.js
65. Add plan command argument parsing
66. Implement plan generation from analysis results
67. Add output formatting (stdout Markdown)
68. Add --json flag support for plan output
69. Write integration tests for plan command

### M3.4 Scaffolding - Templates
70. Create src/scaffold/templates.js with embedded templates
71. Implement README "revival status" section template
72. Create CONTRIBUTING.md template
73. Add GitHub Actions CI workflow templates:
   - Node.js CI workflow
   - Python CI workflow
   - Mixed project CI workflow
74. Implement issue template (.github/ISSUE_TEMPLATE/)
75. Implement PR template (.github/PULL_REQUEST_TEMPLATE/)
76. Add .gitignore sanity additions template
77. Write tests for template rendering

### M3.5 Scaffolding - Writer
78. Create src/scaffold/writer.js for file operations
79. Implement repository copy function (never modify in place by default)
80. Add template application based on repository type
81. Implement diff generation between source and copy
82. Add --in-place flag handling (with confirmation logic)
83. Implement --commit flag for local git branch creation
84. Create branch naming: `revival/scaffold`
85. Add commit message generation
86. Implement diff summary output (human and JSON)
87. Write tests for scaffold writer

### M3.6 Scaffold Command Integration
88. Integrate scaffold command into src/cli.js
89. Add scaffold command argument parsing
90. Implement flag handling (--in-place, --commit, --json)
91. Add confirmation prompts for destructive operations
92. Implement output formatting for diff summaries
93. Write integration tests for scaffold command
94. Test scaffold on synthetic fixtures
95. Test scaffold with --commit flag

### M3.7 Error Handling Enhancement
96. Add comprehensive error handling for file operations
97. Implement graceful degradation for missing git in scaffold
98. Add validation for write permissions
99. Improve error messages for common failure modes
100. Write error handling tests

## Milestone M4: `report` + polish + README

**Goal**: report renders; README install/usage true; `node --test` green

### M4.1 Reporting Module
101. Create src/report/report.js for combined reporting
102. Implement report assembly from analysis, plan, and scaffold data
103. Add Markdown report template with sections:
   - Analysis summary
   - Full prioritized plan
   - Scaffold artifact manifest
   - Next steps
104. Implement --json flag support for machine-readable output
105. Write tests for report generation

### M4.2 Report Command Integration
106. Integrate report command into src/cli.js
107. Add report command argument parsing
108. Implement report generation pipeline
109. Add output formatting options
110. Write integration tests for report command
111. Test report on synthetic fixtures

### M4.3 Documentation
112. Create comprehensive README.md with:
   - Project description and purpose
   - Installation instructions (npm install -g, npx, git clone)
   - Usage examples for all commands
   - Command reference with all flags
   - Example output screenshots
   - Contributing guidelines
   - License information
113. Add CHANGELOG.md template
114. Create CONTRIBUTING.md for project contributors
115. Add CODE_OF_CONDUCT.md
116. Create demo script for video recording

### M4.4 Polish and Refinement
117. Improve CLI help text and error messages
118. Add progress indicators for long operations
119. Implement colorized output (with NO_COLOR support)
120. Add version command (`revive --version`)
121. Implement proper exit codes (0=success, 1=error, 2=invalid args)
122. Add input validation for all commands
123. Implement timeout handling for all git operations
124. Add memory usage monitoring and limits

### M4.5 Performance Optimization
125. Profile analyze command and optimize slow operations
126. Implement caching for repeated git queries
127. Optimize file system operations in scaffold
128. Add performance benchmarks to test suite
129. Ensure memory usage stays under 100MB

### M4.6 Cross-Platform Compatibility
130. Test on Linux (primary)
131. Test on macOS
132. Test on Windows (WSL/git bash)
133. Fix path separator issues
134. Handle line ending differences
135. Test with different git versions (2.20.0+)

### M4.7 Final Testing
136. Run full test suite: `node --test`
137. Verify test coverage meets targets
138. Test all commands on real abandoned repo
139. Perform edge case testing:
   - Empty repositories
   - Very large repositories (timeout handling)
   - Corrupted git repositories
   - Missing permissions
   - Network failures (for URL cloning)
140. Validate zero runtime dependency claim
141. Verify MIT license compliance

### M4.8 Packaging and Distribution
142. Test global installation: `npm install -g .`
143. Test npx usage: `npx . analyze <url>`
144. Verify shebang works correctly
145. Test in clean environment (no dev dependencies)
146. Create verification script for demo preparation

## Success Criteria Checklist

### M2 Complete When:
- [ ] `revive analyze <fixture>` works and produces valid output
- [ ] `revive analyze <real-repo-url>` works (shallow clone)
- [ ] All analysis tests pass
- [ ] Memory usage < 100MB during analysis
- [ ] Analysis completes in < 30 seconds for medium repos

### M3 Complete When:
- [ ] `revive plan <path>` generates prioritized Markdown plan
- [ ] `revive scaffold <path>` creates copy with artifacts
- [ ] `revive scaffold --commit` creates local branch
- [ ] All plan and scaffold tests pass
- [ ] Diff summary shows added/modified files

### M4 Complete When:
- [ ] `revive report <path>` generates combined Markdown report
- [ ] README.md has complete installation and usage instructions
- [ ] `node --test` runs all tests successfully
- [ ] Zero runtime dependencies verified
- [ ] Cross-platform compatibility confirmed
- [ ] Demo script ready for recording