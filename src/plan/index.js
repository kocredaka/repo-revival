/**
 * Plan module entry point
 * @module plan
 */

import { generateRevivalPlan } from './planner.js';
import { renderPlanMarkdown, renderPlanJSON } from './render.js';

/**
 * Generate and format a revival plan
 * @param {object} analysis - Analysis results from analyzeRepository
 * @param {object} options - Options for formatting
 * @param {boolean} options.json - Output as JSON
 * @returns {string} Formatted plan
 */
export async function generatePlan(analysis, options = {}) {
  const plan = generateRevivalPlan(analysis);
  
  if (options.json) {
    return renderPlanJSON(plan);
  }
  
  return renderPlanMarkdown(plan);
}

// Re-export all plan functions
export { generateRevivalPlan } from './planner.js';
export { renderPlanMarkdown, renderPlanJSON } from './render.js';