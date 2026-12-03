/**
 * Git signal analysis
 * @module analyze/signals
 */

import { getGitHistory } from '../gitutil.js';

/**
 * Analyze git signals from repository history
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} Git signals
 */
export async function analyzeSignals(repoPath) {
  const { commits, contributors } = await getGitHistory(repoPath);
  
  return {
    recency: calculateRecency(commits),
    cadence: calculateCadence(commits),
    busFactor: calculateBusFactor(contributors),
    topContributorPercent: calculateTopContributorPercent(contributors),
    totalCommits: commits.length,
    totalContributors: contributors.length,
    commitDates: commits.map(c => c.date)
  };
}

/**
 * Calculate days since last commit
 * @param {Array} commits - Array of commit objects with date property
 * @returns {number} Days since last commit
 */
export function calculateRecency(commits) {
  if (commits.length === 0) return Infinity;
  
  const lastCommit = commits.reduce((latest, commit) => 
    commit.date > latest ? commit.date : latest, commits[0].date
  );
  
  const now = new Date();
  const diffMs = now - lastCommit;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Calculate commit cadence (commits per month over last year)
 * @param {Array} commits - Array of commit objects with date property
 * @returns {number} Commits per month
 */
export function calculateCadence(commits) {
  if (commits.length === 0) return 0;
  
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  
  const recentCommits = commits.filter(commit => commit.date > oneYearAgo);
  
  if (recentCommits.length === 0) return 0;
  
  // Calculate actual time span covered (max 1 year)
  const firstDate = recentCommits.reduce((earliest, commit) => 
    commit.date < earliest ? commit.date : earliest, recentCommits[0].date
  );
  const lastDate = recentCommits.reduce((latest, commit) => 
    commit.date > latest ? commit.date : latest, recentCommits[0].date
  );
  
  const timeSpanMonths = Math.max(1, (lastDate - firstDate) / (1000 * 60 * 60 * 24 * 30.44));
  
  return recentCommits.length / timeSpanMonths;
}

/**
 * Calculate bus factor (minimum contributors needed for 50% of commits)
 * @param {Array} contributors - Array of contributor objects with commits count
 * @returns {number} Bus factor (1-infinity)
 */
export function calculateBusFactor(contributors) {
  if (contributors.length === 0) return Infinity;
  
  const sorted = [...contributors].sort((a, b) => b.commits - a.commits);
  const totalCommits = sorted.reduce((sum, c) => sum + c.commits, 0);
  
  let cumulativeCommits = 0;
  let neededContributors = 0;
  const targetCommits = totalCommits * 0.5; // 50% threshold
  
  for (const contributor of sorted) {
    cumulativeCommits += contributor.commits;
    neededContributors++;
    
    if (cumulativeCommits >= targetCommits) {
      break;
    }
  }
  
  return neededContributors;
}

/**
 * Calculate percentage of commits from top contributor
 * @param {Array} contributors - Array of contributor objects with commits count
 * @returns {number} Percentage (0-100)
 */
export function calculateTopContributorPercent(contributors) {
  if (contributors.length === 0) return 0;
  
  const sorted = [...contributors].sort((a, b) => b.commits - a.commits);
  const totalCommits = sorted.reduce((sum, c) => sum + c.commits, 0);
  
  if (totalCommits === 0) return 0;
  
  return (sorted[0].commits / totalCommits) * 100;
}