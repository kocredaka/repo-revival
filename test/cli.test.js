/**
 * Test suite for CLI interface
 * @module test/cli
 */

import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import { strict as assert } from 'node:assert';
import { spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { createTestRepo } from './fixtures.js';

/**
 * Execute command and capture output
 * @param {string} command - Command to execute
 * @param {string[]} args - Command arguments
 * @returns {Promise<{stdout: string, stderr: string, code: number}>} Command result
 */
async function exec(command, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      resolve({ stdout, stderr, code });
    });

    proc.on('error', (error) => {
      reject(error);
    });
  });
}

describe('CLI Interface', () => {
  describe('Help and version commands', () => {
    it('should show help with --help flag', async () => {
      const { stdout } = await exec('node', ['bin/revive.js', '--help']);
      const output = stdout.toString();
      assert(output.includes('Usage:'));
      assert(output.includes('Commands:'));
      assert(output.includes('analyze'));
    });

    it('should show help with -h flag', async () => {
      const { stdout } = await exec('node', ['bin/revive.js', '-h']);
      const output = stdout.toString();
      assert(output.includes('Usage:'));
      assert(output.includes('Commands:'));
    });

    it('should show version with --version flag', async () => {
      const { stdout } = await exec('node', ['bin/revive.js', '--version']);
      const output = stdout.toString();
      assert(output.includes('repo-revival v'));
    });

    it('should show version with -v flag', async () => {
      const { stdout } = await exec('node', ['bin/revive.js', '-v']);
      const output = stdout.toString();
      assert(output.includes('repo-revival v'));
    });

    it('should show help for no arguments', async () => {
      const { stdout } = await exec('node', ['bin/revive.js']);
      const output = stdout.toString();
      assert(output.includes('Usage:'));
      assert(output.includes('Commands:'));
    });
  });

  describe('Analyze command', () => {
    it('should analyze local repository', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'analyze', path]);
        const output = stdout.toString();
        
        // Should output human-readable format by default
        assert(output.includes('📊 Repository Analysis Report'), 'Should have report title');
        assert(output.includes('Vitality Score:'), 'Should include vitality score');
        assert(output.includes('Repository:'), 'Should include repository info');
        assert(output.includes('Health Check'), 'Should include health check section');
      } finally {
        await cleanup();
      }
    });

    it('should analyze local repository with --json flag', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'analyze', '--json', path]);
        const output = stdout.toString();
        
        // Should output valid JSON
        const result = JSON.parse(output);
        assert.equal(typeof result, 'object');
        assert.equal(typeof result.score.vitality, 'number');
      } finally {
        await cleanup();
      }
    });

    it('should require path argument for analyze', async () => {
      const { stderr, code } = await exec('node', ['bin/revive.js', 'analyze'], {
        stdio: ['pipe', 'pipe', 'pipe']
      }).catch(error => error);
      
      const errorOutput = stderr.toString();
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes('Path or URL required'));
      assert.equal(code, 2); // Invalid args exit code
    });

    it('should show help for analyze --help', async () => {
      const { stdout } = await exec('node', ['bin/revive.js', 'analyze', '--help']);
      const output = stdout.toString();
      assert(output.includes('Usage:'));
      assert(output.includes('analyze'));
    });
  });

  describe('Flag position', () => {
    it('should accept --json after the path for analyze', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'analyze', path, '--json']);
        const result = JSON.parse(stdout.toString());
        assert.equal(typeof result.score.vitality, 'number');
      } finally {
        await cleanup();
      }
    });

    it('should accept --json after the path for plan', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'plan', path, '--json']);
        const result = JSON.parse(stdout.toString());
        assert(Array.isArray(result.tasks), 'Should have tasks array');
      } finally {
        await cleanup();
      }
    });

    it('should accept --json after the path for report', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'report', path, '--json']);
        const result = JSON.parse(stdout.toString());
        assert(result.metadata, 'Should have metadata');
        assert(result.analysis, 'Should have analysis');
      } finally {
        await cleanup();
      }
    });

    it('should accept --json after the path for scaffold', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'scaffold', path, '--json']);
        const result = JSON.parse(stdout.toString());
        assert.equal(result.success, true);
      } finally {
        await cleanup();
      }
    });

    it('should show top contributor percent without scaling (regression: 10000%)', async () => {
      const { path, cleanup } = await createTestRepo({ commitCount: 5, contributorCount: 1 });
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'analyze', path]);
        const output = stdout.toString();
        assert(output.includes('100% of commits'), 'Should show 100% for a single contributor');
        assert(!output.includes('10000%'), 'Must not scale the percent value');
      } finally {
        await cleanup();
      }
    });
  });

  describe('Error handling', () => {
    it('should handle invalid command', async () => {
      const { stderr, code } = await exec('node', ['bin/revive.js', 'invalid-command'], {
        stdio: ['pipe', 'pipe', 'pipe']
      }).catch(error => error);
      
      const errorOutput = stderr.toString();
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes("Unknown command 'invalid-command'"));
      assert.equal(code, 2); // Invalid args exit code
    });

    it('should handle invalid options', async () => {
      const { stderr, code } = await exec('node', ['bin/revive.js', '--invalid-option'], {
        stdio: ['pipe', 'pipe', 'pipe']
      }).catch(error => error);
      
      const errorOutput = stderr.toString();
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes("Unknown command '--invalid-option'"));
      assert.equal(code, 2); // Invalid args exit code
    });

    it('should handle non-existent repository', async () => {
      const { stderr, code } = await exec('node', ['bin/revive.js', 'analyze', '/non/existent/path'], {
        stdio: ['pipe', 'pipe', 'pipe']
      }).catch(error => error);
      
      const errorOutput = stderr.toString();
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes('Not a git repository'));
      assert.equal(code, 1); // Error exit code
    });
  });

  describe('Plan command', () => {
    it('should generate plan for local repository', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'plan', path]);
        const output = stdout.toString();
        
        // Should output Markdown plan
        assert(output.includes('# Repository Revival Plan'), 'Should have plan title');
        assert(output.includes('## Executive Summary'), 'Should have executive summary');
        assert(output.includes('## Priority Tasks'), 'Should have priority tasks section');
      } finally {
        await cleanup();
      }
    });

    it('should generate plan with --json flag', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'plan', '--json', path]);
        const output = stdout.toString();
        
        // Should output valid JSON
        const result = JSON.parse(output);
        assert.equal(typeof result, 'object');
        assert(Array.isArray(result.tasks), 'Should have tasks array');
        assert(Array.isArray(result.notDoing), 'Should have notDoing array');
        assert(result.generatedAt, 'Should have generation timestamp');
      } finally {
        await cleanup();
      }
    });

    it('should require path argument for plan', async () => {
      const { stderr, code } = await exec('node', ['bin/revive.js', 'plan'], {
        stdio: ['pipe', 'pipe', 'pipe']
      }).catch(error => error);
      
      const errorOutput = stderr.toString();
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes('Path or URL required'));
      assert.equal(code, 2); // Invalid args exit code
    });
  });

  describe('Scaffold command', () => {
    it('should scaffold copy of repository', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'scaffold', path]);
        const output = stdout.toString();
        
        // Should output human-readable summary
        assert(output.includes('📦 Scaffolding complete!'), 'Should have success message');
        assert(output.includes('📝 Applied'), 'Should show applied templates count');
        assert(output.includes('💡 Tip:'), 'Should show tips');
      } finally {
        await cleanup();
      }
    });

    it('should scaffold with --json flag', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'scaffold', '--json', path]);
        const output = stdout.toString();
        
        // Should output valid JSON
        const result = JSON.parse(output);
        assert.equal(result.success, true);
        assert(result.workingPath, 'Should have working path');
        assert(Array.isArray(result.appliedTemplates), 'Should have applied templates');
        assert(result.diffSummary, 'Should have diff summary');
      } finally {
        await cleanup();
      }
    });

    it('should require path argument for scaffold', async () => {
      const { stderr, code } = await exec('node', ['bin/revive.js', 'scaffold'], {
        stdio: ['pipe', 'pipe', 'pipe']
      }).catch(error => error);
      
      const errorOutput = stderr.toString();
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes('Path or URL required'));
      assert.equal(code, 2); // Invalid args exit code
    });
  });

  describe('Report command', () => {
    it('should generate report for local repository', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'report', path]);
        const output = stdout.toString();
        
        // Should output Markdown report
        assert(output.includes('# Repository Revival Report'), 'Should have report title');
        assert(output.includes('## Executive Summary'), 'Should have executive summary');
        assert(output.includes('## Analysis Summary'), 'Should have analysis summary');
        assert(output.includes('## Full Revival Plan'), 'Should have plan section');
      } finally {
        await cleanup();
      }
    });

    it('should include the full revival plan tasks in markdown (regression: empty plan section)', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'report', path]);
        const output = stdout.toString();
        assert(output.includes('### P0 - Critical'), 'Should render P0 tasks');
        assert(output.includes('### Not Doing'), 'Should render the Not Doing list');
      } finally {
        await cleanup();
      }
    });

    it('should generate report with --json flag', async () => {
      const { path, cleanup } = await createTestRepo();
      try {
        const { stdout } = await exec('node', ['bin/revive.js', 'report', '--json', path]);
        const output = stdout.toString();
        
        // Should output valid JSON
        const result = JSON.parse(output);
        assert.equal(typeof result, 'object');
        assert(result.metadata, 'Should have metadata');
        assert(result.analysis, 'Should have analysis');
        assert(result.plan, 'Should have plan');
      } finally {
        await cleanup();
      }
    });

    it('should require path argument for report', async () => {
      const { stderr, code } = await exec('node', ['bin/revive.js', 'report'], {
        stdio: ['pipe', 'pipe', 'pipe']
      }).catch(error => error);
      
      const errorOutput = stderr.toString();
      assert(errorOutput.includes('Error:'));
      assert(errorOutput.includes('Path or URL required'));
      assert.equal(code, 2); // Invalid args exit code
    });
  });
});