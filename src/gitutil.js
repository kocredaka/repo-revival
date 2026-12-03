/**
 * Git utilities for safe subprocess execution
 * @module gitutil
 */

import { spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Execute git command safely
 * @param {string[]} args - Git command arguments
 * @param {string} cwd - Working directory
 * @param {object} options - Execution options
 * @returns {Promise<{stdout: string, stderr: string}>} Command result
 */
export async function git(args, cwd, options = {}) {
  const { timeout = 30000 } = options;

  return new Promise((resolve, reject) => {
    const proc = spawn('git', args, {
      cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout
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
      if (code === 0) {
        resolve({ stdout, stderr });
      } else {
        const error = new Error(`git ${args[0]} failed: ${stderr.trim()}`);
        error.code = code;
        error.stdout = stdout;
        error.stderr = stderr;
        reject(error);
      }
    });

    proc.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Depth limit for URL clones. History signals (bus factor, cadence, top
 * contributor) need real commit history: --depth 1 left every URL analysis
 * seeing exactly 1 commit. 200 covers the full history of the small dead
 * repos this tool targets while keeping clones fast; when a repo has more
 * commits than the cap, analyzeRepository flags signals.historyCapped.
 */
export const CLONE_DEPTH = 200;

/**
 * Clone repository to temporary directory
 * @param {string} url - Git repository URL
 * @returns {Promise<{path: string, cleanup: Function, depth: number}>} Clone result with cleanup function
 */
export async function cloneRepo(url) {
  const tempDir = await mkdtemp(join(tmpdir(), 'repo-revival-'));
  
  try {
    await git(['clone', '--depth', String(CLONE_DEPTH), '--single-branch', url, tempDir], process.cwd());
    return {
      path: tempDir,
      cleanup: async () => {
        await rm(tempDir, { recursive: true, force: true });
      },
      depth: CLONE_DEPTH
    };
  } catch (error) {
    // Clean up on failure
    await rm(tempDir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

/**
 * Get git log information
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} Git history data
 */
export async function getGitHistory(repoPath) {
  try {
    // Get commit log with author, date, and message
    const { stdout } = await git([
      'log',
      '--all',
      '--pretty=format:%H|%an|%ae|%ad|%s',
      '--date=iso'
    ], repoPath);

    const commits = stdout.trim().split('\n').filter(Boolean).map(line => {
      const [hash, authorName, authorEmail, date, message] = line.split('|');
      return {
        hash,
        author: { name: authorName, email: authorEmail },
        date: new Date(date),
        message
      };
    });

    // Get contributor statistics
    const { stdout: contributorStdout } = await git([
      'shortlog',
      '-sne',
      '--all'
    ], repoPath);

    const contributors = contributorStdout.trim().split('\n').filter(Boolean).map(line => {
      const match = line.match(/^\s*(\d+)\s+(.*?)\s+<(.+)>$/);
      if (!match) return null;
      const [, commitsCount, name, email] = match;
      return {
        name,
        email,
        commits: parseInt(commitsCount, 10)
      };
    }).filter(Boolean);

    return { commits, contributors };
  } catch (error) {
    // Return empty data if git fails (e.g., empty repo)
    return { commits: [], contributors: [] };
  }
}

/**
 * Get file tree of repository
 * @param {string} repoPath - Repository path
 * @returns {Promise<string[]>} Array of file paths
 */
export async function getFileTree(repoPath) {
  try {
    const { stdout } = await git(['ls-files'], repoPath);
    return stdout.trim().split('\n').filter(Boolean);
  } catch (error) {
    return [];
  }
}

/**
 * Check if a path is a git repository
 * @param {string} path - Path to check
 * @returns {Promise<boolean>} True if git repository
 */
export async function isGitRepo(path) {
  try {
    await git(['rev-parse', '--git-dir'], path);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Get repository URL if available
 * @param {string} repoPath - Repository path
 * @returns {Promise<string|null>} Remote URL or null
 */
export async function getRemoteUrl(repoPath) {
  try {
    const { stdout } = await git(['config', '--get', 'remote.origin.url'], repoPath);
    return stdout.trim() || null;
  } catch (error) {
    return null;
  }
}