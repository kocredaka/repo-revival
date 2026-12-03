/**
 * Report module entry point
 * @module report
 */

import { generateReport } from './report.js';

/**
 * Generate a combined report
 * @param {object} analysis - Analysis results
 * @param {object} plan - Plan results
 * @param {object} scaffold - Scaffold results (optional)
 * @param {object} options - Report options
 * @param {boolean} options.json - Output as JSON
 * @returns {Promise<string>} Formatted report
 */
export async function generateCombinedReport(analysis, plan, scaffold = null, options = {}) {
  return await generateReport(analysis, plan, scaffold, options);
}

// Re-export all report functions
export { generateReport } from './report.js';