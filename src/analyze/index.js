/**
 * Analysis module entry point
 * @module analyze
 */

import { detectRepoType } from './repo.js';
import { analyzeSignals } from './signals.js';
import { analyzeHealth } from './health.js';
import { analyzeDependencies } from './deps.js';
import { calculateVitalityScore } from './score.js';
import { cloneRepo, isGitRepo, getRemoteUrl } from '../gitutil.js';
import { join } from 'node:path';
import { existsSync } from 'node:fs';

/**
 * Analyze a repository (URL or local path)
 * @param {string} pathOrUrl - Local path or git URL
 * @returns {Promise<object>} Analysis results
 */
export async function analyzeRepository(pathOrUrl) {
  let repoPath = pathOrUrl;
  let cleanup = null;
  let url = null;
  let cloneDepth = null;

  // Handle URL cloning
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://') || pathOrUrl.startsWith('git@')) {
    const result = await cloneRepo(pathOrUrl);
    repoPath = result.path;
    cleanup = result.cleanup;
    cloneDepth = result.depth;
    url = pathOrUrl;
  } else {
    // Check if local path exists and is a git repo
    if (!existsSync(join(repoPath, '.git'))) {
      throw new Error(`Not a git repository: ${repoPath}`);
    }
    url = await getRemoteUrl(repoPath);
  }

  try {
    // Run all analysis in parallel where possible
    const [repoType, signals, health] = await Promise.all([
      detectRepoType(repoPath),
      analyzeSignals(repoPath),
      analyzeHealth(repoPath)
    ]);
    
    const deps = await analyzeDependencies(repoPath, repoType);

    const score = calculateVitalityScore({ signals, health, dependencies: deps });

    // A depth-limited URL clone only sees the most recent CLONE_DEPTH
    // commits. If the repo has at least that many, the history signals are
    // computed over a truncated window — flag it instead of silently
    // reporting capped totals as if they were the full history.
    if (cloneDepth && signals.totalCommits >= cloneDepth) {
      signals.historyCapped = true;
    }

    return {
      repository: {
        type: repoType,
        path: repoPath,
        url
      },
      signals,
      health,
      dependencies: deps,
      score
    };
  } finally {
    // Clean up temporary clone if created
    if (cleanup) {
      await cleanup();
    }
  }
}

// Re-export all analysis functions
export { detectRepoType } from './repo.js';
export { analyzeSignals } from './signals.js';
export { analyzeHealth } from './health.js';
export { analyzeDependencies } from './deps.js';
export { calculateVitalityScore } from './score.js';