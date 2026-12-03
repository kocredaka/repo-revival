/**
 * Scaffolding templates
 * @module scaffold/templates
 */

/**
 * Get template by name with context substitution
 * @param {string} name - Template name
 * @param {object} context - Template context
 * @returns {string} Rendered template
 */
export function getTemplate(name, context = {}) {
  const template = TEMPLATES[name];
  if (!template) {
    throw new Error(`Unknown template: ${name}`);
  }
  
  // Simple template substitution
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return context[key] !== undefined ? context[key] : match;
  });
}

/**
 * Get all templates for a repository type
 * @param {string} repoType - Repository type (node/python/mixed/unknown)
 * @returns {Array} Array of template descriptors
 */
export function getTemplatesForRepoType(repoType) {
  const baseTemplates = [
    { name: 'README_REVIVAL_SECTION', path: 'README.revival.md' },
    { name: 'CONTRIBUTING', path: 'CONTRIBUTING.md' },
    { name: 'CODE_OF_CONDUCT', path: 'CODE_OF_CONDUCT.md' },
    { name: 'GITIGNORE_ADDITIONS', path: '.gitignore.additions' },
    { name: 'ISSUE_TEMPLATE_BUG', path: '.github/ISSUE_TEMPLATE/bug_report.md' },
    { name: 'ISSUE_TEMPLATE_FEATURE', path: '.github/ISSUE_TEMPLATE/feature_request.md' },
    { name: 'PULL_REQUEST_TEMPLATE', path: '.github/PULL_REQUEST_TEMPLATE/pull_request_template.md' }
  ];
  
  // Add CI templates based on repo type
  if (repoType === 'node') {
    baseTemplates.push({ name: 'CI_NODE', path: '.github/workflows/node-ci.yml' });
  } else if (repoType === 'python') {
    baseTemplates.push({ name: 'CI_PYTHON', path: '.github/workflows/python-ci.yml' });
  } else {
    // Generic CI for mixed/unknown
    baseTemplates.push({ name: 'CI_GENERIC', path: '.github/workflows/ci.yml' });
  }
  
  return baseTemplates;
}

/**
 * Template definitions
 */
export const TEMPLATES = {
  README_REVIVAL_SECTION: `## 🚀 Revival Status

This repository is undergoing revival! Here's what we're working on:

### 📋 Revival Plan
We're following a prioritized revival plan to bring this project back to life. The focus is on:

1. **Critical fixes** - Address security vulnerabilities and critical bugs
2. **Modernization** - Update dependencies and tooling
3. **Documentation** - Improve README and contribution guidelines
4. **CI/CD** - Set up automated testing and deployment

### 🤝 How to Help
- Review open issues labeled \`revival\` or \`good-first-issue\`
- Help update documentation
- Test the project and report bugs
- Submit PRs for dependency updates

### 📊 Progress
- [ ] Critical issues addressed
- [ ] Dependencies updated
- [ ] CI/CD pipeline working
- [ ] Documentation complete

*This section was added as part of the repository revival process.*
`,

  CONTRIBUTING: `# Contributing to {{projectName}}

Thank you for your interest in contributing! This project is in revival mode, and we welcome all forms of contribution.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   \`\`\`bash
   git clone https://github.com/your-username/{{repoName}}.git
   cd {{repoName}}
   \`\`\`
3. **Create a branch** for your changes:
   \`\`\`bash
   git checkout -b feature/your-feature-name
   \`\`\`

## Development Workflow

### Prerequisites
- {{prerequisites}}

### Building and Testing
\`\`\`bash
{{buildCommands}}
\`\`\`

## Making Changes

### Code Style
- Follow the existing code style
- Add comments for complex logic
- Keep functions small and focused

### Documentation
- Update README.md if your changes affect usage
- Add docstrings for new functions/classes
- Update API documentation if applicable

### Testing
- Add tests for new functionality
- Ensure existing tests pass
- Test edge cases and error conditions

## Submitting Changes

1. **Commit your changes** with descriptive messages:
   \`\`\`bash
   git commit -m "feat: add new feature"
   \`\`\`
2. **Push to your fork**:
   \`\`\`bash
   git push origin feature/your-feature-name
   \`\`\`
3. **Create a Pull Request** on GitHub

## PR Guidelines

### Title
Use conventional commit format: \`type(scope): description\`

Types:
- \`feat\`: New feature
- \`fix\`: Bug fix
- \`docs\`: Documentation only
- \`style\`: Formatting, missing semicolons, etc.
- \`refactor\`: Code restructuring
- \`test\`: Adding or fixing tests
- \`chore\`: Maintenance tasks

### Description
Include:
- What changes were made
- Why they were made
- Any breaking changes
- Related issues

## Code Review

All submissions require review. We use GitHub pull requests for this purpose.

### Review Process
1. Maintainers will review your PR
2. Address any feedback
3. Once approved, a maintainer will merge it

## Community

- Be respectful and inclusive
- Help others when you can
- Report any issues with the contribution process

Thank you for helping revive this project!
`,

  CODE_OF_CONDUCT: `# Contributor Covenant Code of Conduct

## Our Pledge

We as members, contributors, and leaders pledge to make participation in our
community a harassment-free experience for everyone, regardless of age, body
size, visible or invisible disability, ethnicity, sex characteristics, gender
identity and expression, level of experience, education, socio-economic status,
nationality, personal appearance, race, religion, or sexual identity
and orientation.

We pledge to act and interact in ways that contribute to an open, welcoming,
diverse, inclusive, and healthy community.

## Our Standards

Examples of behavior that contributes to a positive environment for our
community include:

* Demonstrating empathy and kindness toward other people
* Being respectful of differing opinions, viewpoints, and experiences
* Giving and gracefully accepting constructive feedback
* Accepting responsibility and apologizing to those affected by our mistakes,
  and learning from the experience
* Focusing on what is best not just for us as individuals, but for the
  overall community

Examples of unacceptable behavior include:

* The use of sexualized language or imagery, and sexual attention or
  advances of any kind
* Trolling, insulting or derogatory comments, and personal or political attacks
* Public or private harassment
* Publishing others' private information, such as a physical or email
  address, without their explicit permission
* Other conduct which could reasonably be considered inappropriate in a
  professional setting

## Enforcement Responsibilities

Community leaders are responsible for clarifying and enforcing our standards of
acceptable behavior and will take appropriate and fair corrective action in
response to any behavior that they deem inappropriate, threatening, offensive,
or harmful.

Community leaders have the right and responsibility to remove, edit, or reject
comments, commits, code, wiki edits, issues, and other contributions that are
not aligned to this Code of Conduct, and will communicate reasons for moderation
decisions when appropriate.

## Scope

This Code of Conduct applies within all community spaces, and also applies when
an individual is officially representing the community in public spaces.
Examples of representing our community include using an official e-mail address,
posting via an official social media account, or acting as an appointed
representative at an online or offline event.

## Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be
reported to the community leaders responsible for enforcement at
{{contactEmail}}.
All complaints will be reviewed and investigated promptly and fairly.

All community leaders are obligated to respect the privacy and security of the
reporter of any incident.

## Enforcement Guidelines

Community leaders will follow these Community Impact Guidelines in determining
the consequences for any action they deem in violation of this Code of Conduct:

### 1. Correction
**Community Impact**: Use of inappropriate language or other behavior deemed
unprofessional or unwelcome in the community.

**Consequence**: A private, written warning from community leaders, providing
clarity around the nature of the violation and an explanation of why the
behavior was inappropriate. A public apology may be requested.

### 2. Warning
**Community Impact**: A violation through a single incident or series
of actions.

**Consequence**: A warning with consequences for continued behavior. No
interaction with the people involved, including unsolicited interaction with
those enforcing the Code of Conduct, for a specified period of time. This
includes avoiding interactions in community spaces as well as external channels
like social media. Violating these terms may lead to a temporary or
permanent ban.

### 3. Temporary Ban
**Community Impact**: A serious violation of community standards, including
sustained inappropriate behavior.

**Consequence**: A temporary ban from any sort of interaction or public
communication with the community for a specified period of time. No public or
private interaction with the people involved, including unsolicited interaction
with those enforcing the Code of Conduct, is allowed during this period.
Violating these terms may lead to a permanent ban.

### 4. Permanent Ban
**Community Impact**: Demonstrating a pattern of violation of community
standards, including sustained inappropriate behavior, harassment of an
individual, or aggression toward or disparagement of classes of individuals.

**Consequence**: A permanent ban from any sort of public interaction within
the community.

## Attribution

This Code of Conduct is adapted from the [Contributor Covenant][homepage],
version 2.0, available at
https://www.contributor-covenant.org/version/2/0/code_of_conduct.html.

Community Impact Guidelines were inspired by [Mozilla's code of conduct
enforcement ladder](https://github.com/mozilla/diversity).

[homepage]: https://www.contributor-covenant.org

For answers to common questions about this code of conduct, see the FAQ at
https://www.contributor-covenant.org/faq. Translations are available at
https://www.contributor-covenant.org/translations.
`,

  GITIGNORE_ADDITIONS: `# IDE and editor files
.vscode/
.idea/
*.swp
*.swo
*~

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*

# Dependency directories
node_modules/
jspm_packages/

# Optional npm cache directory
.npm

# Optional eslint cache
.eslintcache

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env
.env.test

# Build output
dist/
build/
out/
*.tsbuildinfo

# Coverage directory
coverage/
.nyc_output/

# Temporary files
tmp/
temp/

# Misc
*.pid
*.seed
*.pid.lock
`,

  CI_NODE: `name: Node.js CI

on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        node-version: [18.x, 20.x, 22.x]

    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js \${{ matrix.node-version }}
      uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node-version }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Run linting
      run: npm run lint --if-present
    
  build:
    runs-on: ubuntu-latest
    needs: test
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Use Node.js 20.x
      uses: actions/setup-node@v4
      with:
        node-version: 20.x
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build
      run: npm run build --if-present
`,

  CI_PYTHON: `name: Python CI

on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    strategy:
      matrix:
        python-version: ["3.9", "3.10", "3.11", "3.12"]

    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Python \${{ matrix.python-version }}
      uses: actions/setup-python@v4
      with:
        python-version: \${{ matrix.python-version }}
    
    - name: Install dependencies
      run: |
        python -m pip install --upgrade pip
        pip install pytest
        if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
    
    - name: Test with pytest
      run: |
        pytest
    
  lint:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: "3.11"
    
    - name: Install linting tools
      run: |
        python -m pip install --upgrade pip
        pip install black flake8
    
    - name: Check formatting with black
      run: |
        black --check .
    
    - name: Lint with flake8
      run: |
        flake8 .
`,

  CI_GENERIC: `name: CI

on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]

jobs:
  validate:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Check for required files
      run: |
        # Check for basic repository files
        test -f README.md && echo "✓ README.md exists" || echo "⚠ README.md missing"
        test -f LICENSE && echo "✓ LICENSE exists" || echo "⚠ LICENSE missing"
        test -f .gitignore && echo "✓ .gitignore exists" || echo "⚠ .gitignore missing"
    
    - name: Validate structure
      run: |
        # Add project-specific validation here
        echo "Repository structure validation complete"
`,

  ISSUE_TEMPLATE_BUG: `---
name: Bug Report
about: Create a report to help us improve
title: '[BUG] '
labels: bug, needs-triage
assignees: ''
---

## Describe the bug
A clear and concise description of what the bug is.

## To Reproduce
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

## Expected behavior
A clear and concise description of what you expected to happen.

## Actual behavior
A clear and concise description of what actually happened.

## Screenshots
If applicable, add screenshots to help explain your problem.

## Environment
- OS: [e.g. Ubuntu 22.04, macOS 14, Windows 11]
- Browser/CLI: [e.g. Chrome 120, Node.js 20]
- Version: [e.g. 1.0.0]

## Additional context
Add any other context about the problem here.
`,

  ISSUE_TEMPLATE_FEATURE: `---
name: Feature Request
about: Suggest an idea for this project
title: '[FEATURE] '
labels: enhancement, needs-triage
assignees: ''
---

## Is your feature request related to a problem? Please describe.
A clear and concise description of what the problem is. Ex. I'm always frustrated when [...]

## Describe the solution you'd like
A clear and concise description of what you want to happen.

## Describe alternatives you've considered
A clear and concise description of any alternative solutions or features you've considered.

## Additional context
Add any other context or screenshots about the feature request here.
`,

  PULL_REQUEST_TEMPLATE: `## Description
Please include a summary of the changes and the related issue. Please also include relevant motivation and context.

Fixes # (issue)

## Type of change
Please delete options that are not relevant.

- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update
- [ ] Code refactoring
- [ ] Test addition/update
- [ ] CI/CD configuration update

## How Has This Been Tested?
Please describe the tests that you ran to verify your changes. Provide instructions so we can reproduce.

- [ ] Test A
- [ ] Test B

## Checklist:
- [ ] My code follows the style guidelines of this project
- [ ] I have performed a self-review of my own code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes
- [ ] Any dependent changes have been merged and published in downstream modules

## Screenshots (if appropriate):

## Additional Notes:
Any additional information that reviewers should know.
`
};