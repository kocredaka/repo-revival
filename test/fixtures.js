/**
 * Test fixture builder for synthetic repositories
 * @module fixtures
 */

import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execSync } from 'node:child_process';

/**
 * Create a synthetic test repository with controlled characteristics
 * @param {object} config - Repository configuration
 * @returns {Promise<{path: string, cleanup: Function}>} Test repository with cleanup function
 */
export async function createTestRepo(config = {}) {
  const tempDir = await mkdtemp(join(tmpdir(), 'repo-revival-test-'));
  
  // Initialize git repo
  execSync('git init', { cwd: tempDir, stdio: 'ignore' });
  execSync('git config user.email "test@example.com"', { cwd: tempDir, stdio: 'ignore' });
  execSync('git config user.name "Test User"', { cwd: tempDir, stdio: 'ignore' });

  // Apply configuration
  await applyConfig(tempDir, config);

  return {
    path: tempDir,
    cleanup: async () => {
      await rm(tempDir, { recursive: true, force: true });
    }
  };
}

/**
 * Apply configuration to test repository
 * @param {string} repoPath - Repository path
 * @param {object} config - Configuration options
 */
async function applyConfig(repoPath, config) {
  const {
    type = 'node',
    hasReadme = true,
    hasLicense = true,
    hasCI = false,
    hasTests = false,
    hasLockfile = false,
    commitCount = 5,
    contributorCount = 1,
    lastCommitDaysAgo = 30,
    dependencyCount = 3
  } = config;

  // Create basic structure based on type
  if (type === 'node') {
    await createNodeStructure(repoPath, { hasLockfile, dependencyCount });
  } else if (type === 'python') {
    await createPythonStructure(repoPath, { dependencyCount });
  }

  // Create documentation
  if (hasReadme) {
    await writeFile(join(repoPath, 'README.md'), '# Test Repository\n\nThis is a test repository.');
    execSync('git add README.md', { cwd: repoPath, stdio: 'ignore' });
    execSync('git commit -m "Add README"', { cwd: repoPath, stdio: 'ignore' });
  }

  if (hasLicense) {
    await writeFile(join(repoPath, 'LICENSE'), 'MIT License\n\nCopyright (c) Test');
    execSync('git add LICENSE', { cwd: repoPath, stdio: 'ignore' });
    execSync('git commit -m "Add LICENSE"', { cwd: repoPath, stdio: 'ignore' });
  }

  // Create CI config if needed
  if (hasCI) {
    await mkdir(join(repoPath, '.github', 'workflows'), { recursive: true });
    await writeFile(
      join(repoPath, '.github', 'workflows', 'ci.yml'),
      `name: CI
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Test"`
    );
    execSync('git add .github/workflows/ci.yml', { cwd: repoPath, stdio: 'ignore' });
    execSync('git commit -m "Add CI"', { cwd: repoPath, stdio: 'ignore' });
  }

  // Create tests if needed
  if (hasTests) {
    await mkdir(join(repoPath, 'test'), { recursive: true });
    await writeFile(
      join(repoPath, 'test', 'example.test.js'),
      `import { test } from 'node:test';
import { strict as assert } from 'node:assert';

test('example test', () => {
  assert.equal(1 + 1, 2);
});`
    );
    execSync('git add test/example.test.js', { cwd: repoPath, stdio: 'ignore' });
    execSync('git commit -m "Add tests"', { cwd: repoPath, stdio: 'ignore' });
  }

  // Create commit history
  await createCommitHistory(repoPath, {
    commitCount,
    contributorCount,
    lastCommitDaysAgo
  });
}

/**
 * Create Node.js project structure
 * @param {string} repoPath - Repository path
 * @param {object} options - Node.js specific options
 */
async function createNodeStructure(repoPath, options) {
  const { hasLockfile = false, dependencyCount = 3 } = options;

  const dependencies = {};
  for (let i = 0; i < dependencyCount; i++) {
    dependencies[`dep${i}`] = `^1.0.${i}`;
  }

  const packageJson = {
    name: 'test-repo',
    version: '1.0.0',
    description: 'Test repository',
    main: 'index.js',
    scripts: {
      test: 'node --test'
    },
    dependencies,
    engines: {
      node: '>=20.0.0'
    }
  };

  await writeFile(
    join(repoPath, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );

  if (hasLockfile) {
    await writeFile(
      join(repoPath, 'package-lock.json'),
      JSON.stringify({
        name: 'test-repo',
        version: '1.0.0',
        lockfileVersion: 3,
        requires: true,
        dependencies: {}
      }, null, 2)
    );
  }

  execSync('git add package.json', { cwd: repoPath, stdio: 'ignore' });
  if (hasLockfile) {
    execSync('git add package-lock.json', { cwd: repoPath, stdio: 'ignore' });
  }
  execSync('git commit -m "Add package.json"', { cwd: repoPath, stdio: 'ignore' });
}

/**
 * Create Python project structure
 * @param {string} repoPath - Repository path
 * @param {object} options - Python specific options
 */
async function createPythonStructure(repoPath, options) {
  const { dependencyCount = 3 } = options;

  const requirements = [];
  for (let i = 0; i < dependencyCount; i++) {
    requirements.push(`dep${i}==1.0.${i}`);
  }

  await writeFile(
    join(repoPath, 'requirements.txt'),
    requirements.join('\n')
  );

  execSync('git add requirements.txt', { cwd: repoPath, stdio: 'ignore' });
  execSync('git commit -m "Add requirements.txt"', { cwd: repoPath, stdio: 'ignore' });
}

/**
 * Create commit history with specific characteristics
 * @param {string} repoPath - Repository path
 * @param {object} options - History options
 */
async function createCommitHistory(repoPath, options) {
  const { commitCount = 5, contributorCount = 1, lastCommitDaysAgo = 30 } = options;

  // Create initial commits
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - lastCommitDaysAgo);

  for (let i = 0; i < commitCount; i++) {
    const commitDate = new Date(baseDate);
    commitDate.setDate(commitDate.getDate() + i);
    
    // Set commit date
    const env = {
      ...process.env,
      GIT_AUTHOR_DATE: commitDate.toISOString(),
      GIT_COMMITTER_DATE: commitDate.toISOString()
    };

    // Use different author for some commits if multiple contributors
    const authorIndex = Math.min(i, contributorCount - 1);
    if (authorIndex > 0) {
      env.GIT_AUTHOR_NAME = `Contributor ${authorIndex}`;
      env.GIT_AUTHOR_EMAIL = `contributor${authorIndex}@example.com`;
    }

    await writeFile(
      join(repoPath, `file${i}.txt`),
      `Content for commit ${i}`
    );

    execSync(`git add file${i}.txt`, { cwd: repoPath, stdio: 'ignore', env });
    execSync(`git commit -m "Commit ${i}"`, { cwd: repoPath, stdio: 'ignore', env });
  }
}

/**
 * Pre-configured fixture configurations
 */
export const FIXTURE_CONFIGS = {
  HEALTHY_NODE: {
    type: 'node',
    hasReadme: true,
    hasLicense: true,
    hasCI: true,
    hasTests: true,
    hasLockfile: true,
    commitCount: 20,
    contributorCount: 3,
    lastCommitDaysAgo: 7,
    dependencyCount: 5
  },
  DEAD_NODE: {
    type: 'node',
    hasReadme: false,
    hasLicense: false,
    hasCI: false,
    hasTests: false,
    hasLockfile: false,
    commitCount: 3,
    contributorCount: 1,
    lastCommitDaysAgo: 400,
    dependencyCount: 10
  },
  HEALTHY_PYTHON: {
    type: 'python',
    hasReadme: true,
    hasLicense: true,
    hasCI: true,
    hasTests: true,
    commitCount: 15,
    contributorCount: 2,
    lastCommitDaysAgo: 14,
    dependencyCount: 4
  },
  DEAD_PYTHON: {
    type: 'python',
    hasReadme: true,
    hasLicense: false,
    hasCI: false,
    hasTests: false,
    commitCount: 2,
    contributorCount: 1,
    lastCommitDaysAgo: 500,
    dependencyCount: 8
  },
  MIXED: {
    type: 'mixed',
    hasReadme: true,
    hasLicense: true,
    hasCI: false,
    hasTests: true,
    commitCount: 10,
    contributorCount: 2,
    lastCommitDaysAgo: 60,
    dependencyCount: 6
  },
  EMPTY: {
    type: 'unknown',
    hasReadme: false,
    hasLicense: false,
    hasCI: false,
    hasTests: false,
    commitCount: 0,
    contributorCount: 0,
    lastCommitDaysAgo: Infinity,
    dependencyCount: 0
  }
};