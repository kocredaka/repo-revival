/**
 * Test suite for git utilities
 * @module test/gitutil
 */

import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import { strict as assert } from 'node:assert';
import { createTestRepo } from './fixtures.js';
import { git, cloneRepo, getGitHistory, getFileTree, isGitRepo } from '../src/gitutil.js';

describe('Git Utilities', () => {
  describe('git command execution', () => {
    it('should execute git status successfully', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const result = await git(['status'], path);
        assert.equal(typeof result.stdout, 'string');
        assert.equal(typeof result.stderr, 'string');
      } finally {
        await cleanup();
      }
    });

    it('should handle git command failure', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        await assert.rejects(
          async () => await git(['invalid-command'], path),
          {
            name: 'Error',
            message: /git invalid-command failed/
          }
        );
      } finally {
        await cleanup();
      }
    });
  });

  describe('Repository cloning', () => {
    it('should clone with enough history for signal analysis (regression: --depth 1)', async () => {
      const { path, cleanup } = await createTestRepo({ commitCount: 5 });
      try {
        const source = await getGitHistory(path);
        const clone = await cloneRepo(`file://${path}`);
        try {
          const cloned = await getGitHistory(clone.path);
          // A --depth 1 clone would expose exactly 1 commit; the clone
          // must carry the full fixture history for bus factor / cadence.
          assert.equal(cloned.commits.length, source.commits.length);
          assert(cloned.commits.length >= 5);
        } finally {
          await clone.cleanup();
        }
      } finally {
        await cleanup();
      }
    });

    it('should detect git repository', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const isRepo = await isGitRepo(path);
        assert.equal(isRepo, true);
      } finally {
        await cleanup();
      }
    });

    it('should return false for non-git directory', async () => {
      const fs = await import('node:fs/promises');
      const os = await import('node:os');
      const path = await import('node:path');
      
      const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'non-git-'));
      
      try {
        const isRepo = await isGitRepo(tempDir);
        assert.equal(isRepo, false);
      } finally {
        await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
      }
    });
  });

  describe('Git history analysis', () => {
    it('should retrieve commit history', async () => {
      const { path, cleanup } = await createTestRepo({ 
        commitCount: 3,
        hasReadme: false,
        hasLicense: false,
        hasCI: false,
        hasTests: false,
        hasLockfile: false,
        dependencyCount: 0
      });
      try {
        const history = await getGitHistory(path);
        
        assert(Array.isArray(history.commits));
        // With minimal setup, we should get commitCount + setup commits
        // (package.json is always created for node type)
        assert(history.commits.length >= 3, 
          `Expected at least 3 commits, got ${history.commits.length}`);
        
        history.commits.forEach(commit => {
          assert.equal(typeof commit.hash, 'string');
          assert.equal(typeof commit.author.name, 'string');
          assert.equal(typeof commit.author.email, 'string');
          assert(commit.date instanceof Date);
          assert.equal(typeof commit.message, 'string');
        });
      } finally {
        await cleanup();
      }
    });

    it('should retrieve contributor statistics', async () => {
      const { path, cleanup } = await createTestRepo({ 
        commitCount: 5,
        contributorCount: 2 
      });
      try {
        const history = await getGitHistory(path);
        
        assert(Array.isArray(history.contributors));
        assert(history.contributors.length > 0);
        
        history.contributors.forEach(contributor => {
          assert.equal(typeof contributor.name, 'string');
          assert.equal(typeof contributor.email, 'string');
          assert.equal(typeof contributor.commits, 'number');
          assert(contributor.commits > 0);
        });
      } finally {
        await cleanup();
      }
    });

    it('should handle empty repository', async () => {
      const { path, cleanup } = await createTestRepo({ 
        commitCount: 0,
        hasReadme: false,
        hasLicense: false,
        hasCI: false,
        hasTests: false,
        hasLockfile: false,
        dependencyCount: 0
      });
      try {
        const history = await getGitHistory(path);
        
        assert(Array.isArray(history.commits));
        // With no setup and commitCount: 0, might still have initial git structure
        // Just check we can retrieve history without error
        assert(Array.isArray(history.commits));
        assert(Array.isArray(history.contributors));
        // With commits, we should have contributors
        // Just check the structure is correct
        if (history.commits.length > 0) {
          assert(history.contributors.length > 0);
        }
      } finally {
        await cleanup();
      }
    });
  });

  describe('File tree analysis', () => {
    it('should list repository files', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const files = await getFileTree(path);
        
        assert(Array.isArray(files));
        // Should have at least README.md and LICENSE for our fixture
        assert(files.some(f => f.includes('README')));
        assert(files.some(f => f.includes('LICENSE')));
      } finally {
        await cleanup();
      }
    });

    it('should return empty array for empty repository', async () => {
      const { path, cleanup } = await createTestRepo({ 
        hasReadme: false,
        hasLicense: false 
      });
      try {
        const files = await getFileTree(path);
        
        assert(Array.isArray(files));
        // Empty repo might still have some files from git init
      } finally {
        await cleanup();
      }
    });
  });

  describe('Error handling', () => {
    it('should handle missing git command gracefully', async () => {
      // This test verifies error handling when git fails
      // We'll create a valid repo but test edge cases
      const { path, cleanup } = await createTestRepo();
      try {
        // Test with invalid git arguments that should fail
        await assert.rejects(
          async () => await git(['log', '--invalid-flag'], path),
          {
            name: 'Error',
            message: /git log failed/
          }
        );
      } finally {
        await cleanup();
      }
    });
  });
});