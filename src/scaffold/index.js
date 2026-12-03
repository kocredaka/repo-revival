/**
 * Scaffold module entry point
 * @module scaffold
 */

import { scaffoldRepo } from './writer.js';
import { getTemplate, getTemplatesForRepoType, TEMPLATES } from './templates.js';

/**
 * Scaffold revival artifacts
 * @param {string} sourcePath - Source repository path
 * @param {object} options - Scaffolding options
 * @param {string} options.targetPath - Target path (optional)
 * @param {boolean} options.inPlace - Write directly to source
 * @param {boolean} options.commit - Commit changes to git
 * @param {string} options.repoType - Repository type
 * @returns {Promise<object>} Scaffold results
 */
export async function scaffoldRepository(sourcePath, options = {}) {
  const { targetPath, inPlace = false, commit = false, repoType = 'unknown' } = options;
  
  return await scaffoldRepo(sourcePath, targetPath, {
    inPlace,
    commit,
    repoType
  });
}

// Re-export all scaffold functions
export { scaffoldRepo } from './writer.js';
export { getTemplate, getTemplatesForRepoType, TEMPLATES } from './templates.js';