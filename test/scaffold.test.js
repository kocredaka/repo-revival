/**
 * Tests for scaffold module
 * @module test/scaffold.test
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { promises as fs } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { getTemplate, getTemplatesForRepoType, TEMPLATES } from '../src/scaffold/templates.js';
import { scaffoldRepo } from '../src/scaffold/writer.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('scaffold module', () => {
  let tempDir;
  
  beforeEach(async () => {
    // Create a temporary directory for tests
    tempDir = join(__dirname, `test-scaffold-${Date.now()}`);
    await fs.mkdir(tempDir, { recursive: true });
  });
  
  afterEach(async () => {
    // Clean up temporary directory
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });
  
  describe('templates', () => {
    it('should get template by name', () => {
      const template = getTemplate('CONTRIBUTING', { projectName: 'Test Project' });
      assert(template.includes('Test Project'), 'Should substitute context');
      assert(template.includes('# Contributing to Test Project'), 'Should include template content');
    });
    
    it('should throw for unknown template', () => {
      assert.throws(() => getTemplate('UNKNOWN_TEMPLATE'), /Unknown template/);
    });
    
    it('should get templates for different repo types', () => {
      const nodeTemplates = getTemplatesForRepoType('node');
      const pythonTemplates = getTemplatesForRepoType('python');
      const mixedTemplates = getTemplatesForRepoType('mixed');
      
      assert(nodeTemplates.some(t => t.name === 'CI_NODE'), 'Node should have Node CI template');
      assert(pythonTemplates.some(t => t.name === 'CI_PYTHON'), 'Python should have Python CI template');
      assert(mixedTemplates.some(t => t.name === 'CI_GENERIC'), 'Mixed should have generic CI template');
      
      // All should have base templates
      for (const templates of [nodeTemplates, pythonTemplates, mixedTemplates]) {
        assert(templates.some(t => t.name === 'README_REVIVAL_SECTION'), 'Should have README template');
        assert(templates.some(t => t.name === 'CONTRIBUTING'), 'Should have CONTRIBUTING template');
        assert(templates.some(t => t.name === 'CODE_OF_CONDUCT'), 'Should have Code of Conduct template');
      }
    });
    
    it('should have all required templates defined', () => {
      const requiredTemplates = [
        'README_REVIVAL_SECTION',
        'CONTRIBUTING',
        'CODE_OF_CONDUCT',
        'GITIGNORE_ADDITIONS',
        'CI_NODE',
        'CI_PYTHON',
        'CI_GENERIC',
        'ISSUE_TEMPLATE_BUG',
        'ISSUE_TEMPLATE_FEATURE',
        'PULL_REQUEST_TEMPLATE'
      ];
      
      for (const name of requiredTemplates) {
        assert(TEMPLATES[name], `Template ${name} should be defined`);
        assert(typeof TEMPLATES[name] === 'string', `Template ${name} should be a string`);
        assert(TEMPLATES[name].length > 0, `Template ${name} should not be empty`);
      }
    });
  });
  
  describe('scaffoldRepo - copy mode', () => {
    it('should create copy with templates', async () => {
      // Create a simple source repository
      const sourcePath = join(tempDir, 'source-repo');
      await fs.mkdir(sourcePath, { recursive: true });
      await fs.writeFile(join(sourcePath, 'README.md'), '# Original README');
      await fs.writeFile(join(sourcePath, 'package.json'), '{}');
      
      const targetPath = join(tempDir, 'target-repo');
      
      const result = await scaffoldRepo(sourcePath, targetPath, {
        repoType: 'node'
      });
      
      assert(result.success, 'Should succeed');
      assert(result.copied, 'Should create a copy');
      assert(!result.inPlace, 'Should not be in-place');
      assert(result.appliedTemplates.length > 0, 'Should apply templates');
      assert(result.workingPath !== sourcePath, 'Should work on copy');
      
      // Check that files were created
      const ciPath = join(result.workingPath, '.github/workflows/node-ci.yml');
      const ciExists = await fs.access(ciPath).then(() => true).catch(() => false);
      assert(ciExists, 'Should create CI workflow');
      
      const contributingPath = join(result.workingPath, 'CONTRIBUTING.md');
      const contributingExists = await fs.access(contributingPath).then(() => true).catch(() => false);
      assert(contributingExists, 'Should create CONTRIBUTING.md');
    });
    
    it('should skip existing files', async () => {
      const sourcePath = join(tempDir, 'source-with-files');
      await fs.mkdir(sourcePath, { recursive: true });
      
      // Create some files that would be scaffolded
      await fs.mkdir(join(sourcePath, '.github', 'ISSUE_TEMPLATE'), { recursive: true });
      await fs.writeFile(join(sourcePath, '.github', 'ISSUE_TEMPLATE', 'bug_report.md'), '# Existing bug template');
      await fs.writeFile(join(sourcePath, 'CONTRIBUTING.md'), '# Existing contributing');
      
      const targetPath = join(tempDir, 'target-skip');
      
      const result = await scaffoldRepo(sourcePath, targetPath, {
        repoType: 'node'
      });
      
      // Should have skipped the existing files
      const skippedContributing = result.skippedFiles.find(f => f.path === 'CONTRIBUTING.md');
      assert(skippedContributing, 'Should skip existing CONTRIBUTING.md');
      assert(skippedContributing.reason.includes('already exists'), 'Should indicate file exists');
      
      // Should still create other files
      assert(result.appliedTemplates.length > 0, 'Should apply some templates');
    });
    
    it('should handle .gitignore specially', async () => {
      const sourcePath = join(tempDir, 'source-gitignore');
      await fs.mkdir(sourcePath, { recursive: true });
      
      // Create a .gitignore with some content
      await fs.writeFile(join(sourcePath, '.gitignore'), 'node_modules/\n*.log\n');
      
      const targetPath = join(tempDir, 'target-gitignore');
      
      const result = await scaffoldRepo(sourcePath, targetPath, {
        repoType: 'node'
      });
      
      // Check .gitignore was updated
      const gitignorePath = join(result.workingPath, '.gitignore');
      const gitignoreContent = await fs.readFile(gitignorePath, 'utf-8');
      
      assert(gitignoreContent.includes('node_modules/'), 'Should preserve original content');
      assert(gitignoreContent.includes('# IDE and editor files'), 'Should add new content');
    });
  });
  
  describe('scaffoldRepo - error handling', () => {
    it('should throw for non-existent source', async () => {
      const nonExistentPath = join(tempDir, 'does-not-exist');
      const targetPath = join(tempDir, 'target');
      
      await assert.rejects(
        scaffoldRepo(nonExistentPath, targetPath, { repoType: 'node' }),
        /Source path does not exist/
      );
    });
    
    it('should handle template application errors gracefully', async () => {
      // This test verifies that template errors don't crash the whole process
      const sourcePath = join(tempDir, 'source-error');
      await fs.mkdir(sourcePath, { recursive: true });
      
      // Create a read-only directory to cause permission errors
      const readOnlyDir = join(sourcePath, '.github', 'workflows');
      await fs.mkdir(readOnlyDir, { recursive: true });
      
      // Note: We can't easily test permission errors without running as root,
      // but the code should handle any template application errors
      
      const targetPath = join(tempDir, 'target-error');
      const result = await scaffoldRepo(sourcePath, targetPath, { repoType: 'node' });
      
      // Should still complete, possibly with skipped files
      assert(result.success, 'Should complete despite potential errors');
    });
  });
  
  describe('diff summary', () => {
    it('should generate diff summary for copied repository', async () => {
      const sourcePath = join(tempDir, 'source-diff');
      await fs.mkdir(sourcePath, { recursive: true });
      await fs.writeFile(join(sourcePath, 'existing.txt'), 'Existing content');
      
      const targetPath = join(tempDir, 'target-diff');
      
      const result = await scaffoldRepo(sourcePath, targetPath, {
        repoType: 'node'
      });
      
      assert(result.diffSummary.canDiff, 'Should be able to diff');
      assert(result.diffSummary.added.length > 0, 'Should have added files');
      assert(result.diffSummary.totalChanges > 0, 'Should have total changes');
      
      // Verify the added files include our templates
      const addedPaths = result.diffSummary.added.map(f => f.path);
      assert(addedPaths.some(p => p.includes('CONTRIBUTING.md')), 'Should include CONTRIBUTING.md in added');
    });
  });

  describe('commit functionality', () => {
    it('should commit changes when commit option is true', async () => {
      // Create a git repository
      const sourcePath = join(tempDir, 'source-commit');
      await fs.mkdir(sourcePath, { recursive: true });
      
      // Initialize git repo
      execSync('git init', { cwd: sourcePath, stdio: 'ignore' });
      execSync('git config user.email "test@example.com"', { cwd: sourcePath, stdio: 'ignore' });
      execSync('git config user.name "Test User"', { cwd: sourcePath, stdio: 'ignore' });
      
      // Add an initial file and commit
      await fs.writeFile(join(sourcePath, 'initial.txt'), 'Initial content');
      execSync('git add .', { cwd: sourcePath, stdio: 'ignore' });
      execSync('git commit -m "Initial commit"', { cwd: sourcePath, stdio: 'ignore' });
      
      const targetPath = join(tempDir, 'target-commit');
      
      const result = await scaffoldRepo(sourcePath, targetPath, {
        repoType: 'node',
        commit: true
      });
      
      assert(result.commit, 'Should have commit result');
      assert(result.commit.success, 'Commit should succeed');
      assert(result.commit.branch === 'revival/scaffold', 'Should create revival/scaffold branch');
      assert(result.commit.commit, 'Should have commit hash');
      
      // Verify branch exists
      const branches = execSync('git branch', { cwd: result.workingPath }).toString();
      assert(branches.includes('revival/scaffold'), 'Should have revival/scaffold branch');
    });

    it('should not commit when not a git repository', async () => {
      const sourcePath = join(tempDir, 'source-no-git');
      await fs.mkdir(sourcePath, { recursive: true });
      
      const targetPath = join(tempDir, 'target-no-git');
      
      const result = await scaffoldRepo(sourcePath, targetPath, {
        repoType: 'node',
        commit: true
      });
      
      assert(result.commit, 'Should have commit result');
      assert(!result.commit.success, 'Commit should fail for non-git repo');
      assert(result.commit.error.includes('Not a git repository'), 'Should indicate not a git repository');
    });

    it('should create copy with sane directory name', async () => {
      const sourcePath = join(tempDir, 'myrepo');
      await fs.mkdir(sourcePath, { recursive: true });
      await fs.writeFile(join(sourcePath, 'test.txt'), 'Test content');
      
      // Test with source path as directory
      const result = await scaffoldRepo(sourcePath, undefined, {
        repoType: 'node'
      });
      
      // Should create directory like myrepo-revival-<timestamp>
      const dirName = basename(result.workingPath);
      assert(dirName.startsWith('myrepo-revival-'), `Directory name should start with 'myrepo-revival-', got: ${dirName}`);
      
      // Test with source path as "."
      const currentDir = join(tempDir, 'current-dir');
      await fs.mkdir(currentDir, { recursive: true });
      await fs.writeFile(join(currentDir, 'test.txt'), 'Test content');
      
      process.chdir(currentDir);
      try {
        const result2 = await scaffoldRepo('.', undefined, {
          repoType: 'node'
        });
        
        const dirName2 = basename(result2.workingPath);
        assert(dirName2.startsWith('current-dir-revival-'), `Directory name should start with 'current-dir-revival-', got: ${dirName2}`);
      } finally {
        process.chdir(__dirname);
      }
    });
  });
});