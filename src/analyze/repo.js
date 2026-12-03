/**
 * Repository type detection
 * @module analyze/repo
 */

import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Detect repository type based on file presence
 * @param {string} repoPath - Repository path
 * @returns {Promise<'node'|'python'|'mixed'|'unknown'>} Repository type
 */
export async function detectRepoType(repoPath) {
  const indicators = {
    node: ['package.json'],
    python: ['requirements.txt', 'pyproject.toml', 'setup.py', 'Pipfile']
  };

  const files = await readdir(repoPath).catch(() => []);
  
  let hasNode = false;
  let hasPython = false;

  for (const file of files) {
    if (indicators.node.includes(file)) {
      hasNode = true;
    }
    if (indicators.python.includes(file)) {
      hasPython = true;
    }
  }

  if (hasNode && hasPython) return 'mixed';
  if (hasNode) return 'node';
  if (hasPython) return 'python';
  return 'unknown';
}

/**
 * Get repository layout information
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} File presence map
 */
export async function getRepoLayout(repoPath) {
  const layout = {
    // Node.js indicators
    hasPackageJson: false,
    hasPackageLockJson: false,
    hasNodeModules: false,
    // Python indicators
    hasRequirementsTxt: false,
    hasPyprojectToml: false,
    hasSetupPy: false,
    hasPipfile: false,
    // Common
    hasGit: false,
    hasReadme: false,
    hasLicense: false,
    // Directories
    hasSrcDir: false,
    hasTestDir: false,
    hasTestsDir: false,
    hasSpecDir: false,
    hasDocsDir: false
  };

  try {
    const files = await readdir(repoPath);
    
    for (const file of files) {
      const filePath = join(repoPath, file);
      const stats = await stat(filePath).catch(() => null);
      
      if (!stats) continue;

      switch (file.toLowerCase()) {
        case 'package.json':
          layout.hasPackageJson = true;
          break;
        case 'package-lock.json':
          layout.hasPackageLockJson = true;
          break;
        case 'node_modules':
          layout.hasNodeModules = stats.isDirectory();
          break;
        case 'requirements.txt':
          layout.hasRequirementsTxt = true;
          break;
        case 'pyproject.toml':
          layout.hasPyprojectToml = true;
          break;
        case 'setup.py':
          layout.hasSetupPy = true;
          break;
        case 'pipfile':
          layout.hasPipfile = true;
          break;
        case '.git':
          layout.hasGit = stats.isDirectory();
          break;
        case 'readme.md':
        case 'readme':
        case 'readme.txt':
          layout.hasReadme = true;
          break;
        case 'license':
        case 'license.md':
        case 'license.txt':
        case 'license.mit':
        case 'license.apache':
          layout.hasLicense = true;
          break;
      }

      if (stats.isDirectory()) {
        switch (file.toLowerCase()) {
          case 'src':
            layout.hasSrcDir = true;
            break;
          case 'test':
            layout.hasTestDir = true;
            break;
          case 'tests':
            layout.hasTestsDir = true;
            break;
          case 'spec':
            layout.hasSpecDir = true;
            break;
          case 'docs':
          case 'documentation':
            layout.hasDocsDir = true;
            break;
        }
      }
    }
  } catch (error) {
    // Ignore errors, return partial layout
  }

  return layout;
}