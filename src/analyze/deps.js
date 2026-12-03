/**
 * Dependency analysis
 * @module analyze/deps
 */

import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Analyze repository dependencies
 * @param {string} repoPath - Repository path
 * @param {string} repoType - Repository type ('node', 'python', 'mixed', 'unknown')
 * @returns {Promise<object>} Dependency analysis results
 */
export async function analyzeDependencies(repoPath, repoType) {
  const result = {
    staleness: 0,
    lockfileAge: null,
    engineMismatch: false,
    dependencyCount: 0,
    outdatedCount: 0,
    hasLockfile: false,
    packageManager: null
  };

  switch (repoType) {
    case 'node':
      return await analyzeNodeDeps(repoPath);
    case 'python':
      return await analyzePythonDeps(repoPath);
    case 'mixed':
      const [nodeResult, pythonResult] = await Promise.all([
        analyzeNodeDeps(repoPath),
        analyzePythonDeps(repoPath)
      ]);
      return combineMixedResults(nodeResult, pythonResult);
    default:
      return result;
  }
}

/**
 * Analyze Node.js dependencies
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} Node.js dependency analysis
 */
export async function analyzeNodeDeps(repoPath) {
  const result = {
    staleness: 0,
    lockfileAge: null,
    engineMismatch: false,
    dependencyCount: 0,
    outdatedCount: 0,
    hasLockfile: false,
    packageManager: 'npm'
  };

  try {
    const packageJsonPath = join(repoPath, 'package.json');
    const packageJsonContent = await readFile(packageJsonPath, 'utf-8');
    const pkg = JSON.parse(packageJsonContent);

    // Count dependencies
    const deps = Object.keys(pkg.dependencies || {});
    const devDeps = Object.keys(pkg.devDependencies || {});
    const peerDeps = Object.keys(pkg.peerDependencies || {});
    const optionalDeps = Object.keys(pkg.optionalDependencies || {});
    
    result.dependencyCount = deps.length + devDeps.length + peerDeps.length + optionalDeps.length;

    // Check for lockfiles
    const lockfiles = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'];
    for (const lockfile of lockfiles) {
      try {
        const lockfilePath = join(repoPath, lockfile);
        const stats = await stat(lockfilePath);
        result.hasLockfile = true;
        result.lockfileAge = Math.floor((Date.now() - stats.mtimeMs) / (1000 * 60 * 60 * 24));
        
        if (lockfile === 'yarn.lock') result.packageManager = 'yarn';
        if (lockfile === 'pnpm-lock.yaml') result.packageManager = 'pnpm';
        
        break;
      } catch {}
    }

    // Check Node.js engine compatibility
    if (pkg.engines?.node) {
      const required = pkg.engines.node;
      const current = process.version;
      
      // Simple check: if engine requirement is a range, mark as mismatch if current doesn't satisfy
      // For simplicity, we'll just check if there's an engines field
      result.engineMismatch = false; // Would need semver parsing for real check
    }

    // Calculate staleness score (simplified)
    // 0-100 where 0 = no deps or very stale, 100 = fresh lockfile and small deps
    let score = 0;
    
    if (result.hasLockfile && result.lockfileAge !== null) {
      // Fresh lockfile (less than 30 days old) = +50 points
      if (result.lockfileAge < 30) score += 50;
      // Moderate (30-90 days) = +25 points
      else if (result.lockfileAge < 90) score += 25;
      // Old (90-180 days) = +10 points
      else if (result.lockfileAge < 180) score += 10;
    } else {
      // No lockfile = -20 points
      score -= 20;
    }
    
    // Few dependencies = better
    if (result.dependencyCount === 0) score += 30;
    else if (result.dependencyCount < 10) score += 20;
    else if (result.dependencyCount < 30) score += 10;
    else score -= 10;
    
    result.staleness = Math.max(0, Math.min(100, score));

  } catch (error) {
    // If package.json doesn't exist or can't be parsed, return default result
  }

  return result;
}

/**
 * Analyze Python dependencies
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} Python dependency analysis
 */
export async function analyzePythonDeps(repoPath) {
  const result = {
    staleness: 0,
    lockfileAge: null,
    engineMismatch: false,
    dependencyCount: 0,
    outdatedCount: 0,
    hasLockfile: false,
    packageManager: 'pip'
  };

  try {
    // Check for requirements.txt
    const reqPath = join(repoPath, 'requirements.txt');
    const reqContent = await readFile(reqPath, 'utf-8');
    const lines = reqContent.split('\n').filter(line => 
      line.trim() && !line.trim().startsWith('#') && !line.trim().startsWith('-')
    );
    
    result.dependencyCount = lines.length;

    // Check for lockfiles
    const lockfiles = ['Pipfile.lock', 'poetry.lock'];
    for (const lockfile of lockfiles) {
      try {
        const lockfilePath = join(repoPath, lockfile);
        const stats = await stat(lockfilePath);
        result.hasLockfile = true;
        result.lockfileAge = Math.floor((Date.now() - stats.mtimeMs) / (1000 * 60 * 60 * 24));
        
        if (lockfile === 'Pipfile.lock') result.packageManager = 'pipenv';
        if (lockfile === 'poetry.lock') result.packageManager = 'poetry';
        
        break;
      } catch {}
    }

    // Check for pyproject.toml
    try {
      const pyprojectPath = join(repoPath, 'pyproject.toml');
      const pyprojectContent = await readFile(pyprojectPath, 'utf-8');
      if (pyprojectContent.includes('[tool.poetry]')) {
        result.packageManager = 'poetry';
      }
    } catch {}

    // Calculate staleness score (simplified)
    let score = 0;
    
    if (result.hasLockfile && result.lockfileAge !== null) {
      if (result.lockfileAge < 30) score += 50;
      else if (result.lockfileAge < 90) score += 25;
      else if (result.lockfileAge < 180) score += 10;
    } else {
      score -= 20;
    }
    
    if (result.dependencyCount === 0) score += 30;
    else if (result.dependencyCount < 10) score += 20;
    else if (result.dependencyCount < 30) score += 10;
    else score -= 10;
    
    result.staleness = Math.max(0, Math.min(100, score));

  } catch (error) {
    // If no Python dependency files found, check for setup.py
    try {
      const setupPath = join(repoPath, 'setup.py');
      await readFile(setupPath, 'utf-8');
      result.dependencyCount = 1; // At least one dependency file exists
    } catch {}
  }

  return result;
}

/**
 * Combine results from mixed repository analysis
 * @param {object} nodeResult - Node.js analysis results
 * @param {object} pythonResult - Python analysis results
 * @returns {object} Combined results
 */
function combineMixedResults(nodeResult, pythonResult) {
  return {
    staleness: Math.round((nodeResult.staleness + pythonResult.staleness) / 2),
    lockfileAge: nodeResult.lockfileAge || pythonResult.lockfileAge,
    engineMismatch: nodeResult.engineMismatch || pythonResult.engineMismatch,
    dependencyCount: nodeResult.dependencyCount + pythonResult.dependencyCount,
    outdatedCount: nodeResult.outdatedCount + pythonResult.outdatedCount,
    hasLockfile: nodeResult.hasLockfile || pythonResult.hasLockfile,
    packageManager: 'mixed'
  };
}