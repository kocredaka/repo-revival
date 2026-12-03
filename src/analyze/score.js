/**
 * Vitality scoring
 * @module analyze/score
 */

/**
 * Calculate vitality score from analysis results
 * @param {object} analysis - Combined analysis results
 * @param {object} analysis.signals - Git signal analysis
 * @param {object} analysis.health - Health indicators
 * @param {object} analysis.dependencies - Dependency analysis
 * @returns {object} Vitality score with reason codes
 */
export function calculateVitalityScore(analysis) {
  const { signals, health, dependencies } = analysis;
  
  // Calculate individual component scores (0-100 each)
  const recencyScore = calculateRecencyScore(signals.recency);
  const cadenceScore = calculateCadenceScore(signals.cadence);
  const busFactorScore = calculateBusFactorScore(signals.busFactor);
  const contributorScore = calculateContributorScore(signals.topContributorPercent);
  const docsScore = calculateDocsScore(health);
  const ciScore = calculateCIScore(health);
  const testScore = calculateTestScore(health);
  const depsScore = dependencies.staleness;

  // Weighted average (weights sum to 1.0)
  const weights = {
    recency: 0.25,      // Most important: how recently active
    cadence: 0.15,      // Recent activity pattern
    busFactor: 0.10,    // Contributor distribution
    contributor: 0.05,  // Single contributor dominance
    docs: 0.10,         // Documentation quality
    ci: 0.15,          // CI/CD setup
    tests: 0.10,       // Testing
    deps: 0.10         // Dependency freshness
  };

  const vitality = Math.round(
    recencyScore * weights.recency +
    cadenceScore * weights.cadence +
    busFactorScore * weights.busFactor +
    contributorScore * weights.contributor +
    docsScore * weights.docs +
    ciScore * weights.ci +
    testScore * weights.tests +
    depsScore * weights.deps
  );

  // Generate reason codes
  const reasonCodes = generateReasonCodes({
    recency: signals.recency,
    cadence: signals.cadence,
    busFactor: signals.busFactor,
    topContributorPercent: signals.topContributorPercent,
    hasReadme: health.hasReadme,
    hasLicense: health.hasLicense,
    hasCI: health.hasCI,
    hasTests: health.hasTests,
    staleness: dependencies.staleness,
    hasLockfile: dependencies.hasLockfile
  });

  return {
    vitality: Math.max(0, Math.min(100, vitality)),
    reasonCodes,
    componentScores: {
      recency: recencyScore,
      cadence: cadenceScore,
      busFactor: busFactorScore,
      contributor: contributorScore,
      docs: docsScore,
      ci: ciScore,
      tests: testScore,
      deps: depsScore
    }
  };
}

/**
 * Calculate recency score (0-100)
 * @param {number} recency - Days since last commit
 * @returns {number} Score
 */
function calculateRecencyScore(recency) {
  if (recency === Infinity || recency > 365 * 2) return 0; // > 2 years = dead
  if (recency > 365) return 10; // 1-2 years = nearly dead
  if (recency > 180) return 30; // 6-12 months = stale
  if (recency > 90) return 50; // 3-6 months = inactive
  if (recency > 30) return 70; // 1-3 months = somewhat active
  if (recency > 7) return 90; // 1-4 weeks = active
  return 100; // < 1 week = very active
}

/**
 * Calculate cadence score (0-100)
 * @param {number} cadence - Commits per month
 * @returns {number} Score
 */
function calculateCadenceScore(cadence) {
  if (cadence === 0) return 0;
  if (cadence < 0.5) return 20; // < 1 commit every 2 months
  if (cadence < 1) return 40; // < 1 commit per month
  if (cadence < 5) return 60; // 1-5 commits per month
  if (cadence < 10) return 80; // 5-10 commits per month
  return 100; // > 10 commits per month
}

/**
 * Calculate bus factor score (0-100)
 * @param {number} busFactor - Minimum contributors for 50% of commits
 * @returns {number} Score
 */
function calculateBusFactorScore(busFactor) {
  if (busFactor === Infinity) return 0; // No contributors
  if (busFactor === 1) return 30; // Single point of failure
  if (busFactor === 2) return 60; // 2 people
  if (busFactor <= 3) return 80; // 3 people
  return 100; // 4+ people needed
}

/**
 * Calculate contributor distribution score (0-100)
 * @param {number} topContributorPercent - Percentage from top contributor
 * @returns {number} Score
 */
function calculateContributorScore(topContributorPercent) {
  if (topContributorPercent >= 90) return 10; // One person dominates
  if (topContributorPercent >= 70) return 30;
  if (topContributorPercent >= 50) return 50;
  if (topContributorPercent >= 30) return 70;
  if (topContributorPercent >= 10) return 90;
  return 100; // Well distributed
}

/**
 * Calculate documentation score (0-100)
 * @param {object} health - Health indicators
 * @returns {number} Score
 */
function calculateDocsScore(health) {
  let score = 0;
  
  if (health.hasReadme) {
    score += 40;
    if (health.readmeSize > 1000) score += 20; // Substantial README
  }
  
  if (health.hasLicense) {
    score += 30;
    if (health.licenseType && health.licenseType !== 'unknown') {
      score += 10; // Known license type
    }
  }
  
  if (health.hasContributing) score += 10;
  if (health.hasCodeOfConduct) score += 10;
  
  return Math.min(100, score);
}

/**
 * Calculate CI score (0-100)
 * @param {object} health - Health indicators
 * @returns {number} Score
 */
function calculateCIScore(health) {
  return health.hasCI ? 100 : 0;
}

/**
 * Calculate test score (0-100)
 * @param {object} health - Health indicators
 * @returns {number} Score
 */
function calculateTestScore(health) {
  if (!health.hasTests) return 0;
  
  let score = 50; // Has tests directory
  
  if (health.testCount > 0) {
    score += Math.min(50, health.testCount * 5); // Up to 50 points for test count
  }
  
  return Math.min(100, score);
}

/**
 * Generate reason codes for vitality score
 * @param {object} indicators - Analysis indicators
 * @returns {string[]} Array of reason codes
 */
export function generateReasonCodes(indicators) {
  const reasons = [];

  // Recency reasons
  if (indicators.recency > 365) {
    reasons.push('INACTIVE_2Y');
  } else if (indicators.recency > 180) {
    reasons.push('INACTIVE_6M');
  } else if (indicators.recency > 90) {
    reasons.push('INACTIVE_3M');
  }

  // Cadence reasons
  if (indicators.cadence < 0.5) {
    reasons.push('LOW_CADENCE');
  }

  // Bus factor reasons
  if (indicators.busFactor === 1) {
    reasons.push('SINGLE_MAINTAINER');
  } else if (indicators.busFactor === Infinity) {
    reasons.push('NO_CONTRIBUTORS');
  }

  // Contributor distribution
  if (indicators.topContributorPercent > 80) {
    reasons.push('DOMINANT_CONTRIBUTOR');
  }

  // Documentation reasons
  if (!indicators.hasReadme) {
    reasons.push('NO_README');
  }
  if (!indicators.hasLicense) {
    reasons.push('NO_LICENSE');
  }

  // Infrastructure reasons
  if (!indicators.hasCI) {
    reasons.push('NO_CI');
  }
  if (!indicators.hasTests) {
    reasons.push('NO_TESTS');
  }

  // Dependency reasons
  if (indicators.staleness < 30) {
    reasons.push('STALE_DEPS');
  }
  if (!indicators.hasLockfile) {
    reasons.push('NO_LOCKFILE');
  }

  // If no negative reasons and good signals, add positive codes
  if (reasons.length === 0) {
    if (indicators.recency < 30) {
      reasons.push('RECENTLY_ACTIVE');
    }
    if (indicators.cadence > 5) {
      reasons.push('HIGH_CADENCE');
    }
    if (indicators.busFactor >= 3) {
      reasons.push('HEALTHY_CONTRIBUTORS');
    }
    if (indicators.hasCI && indicators.hasTests) {
      reasons.push('GOOD_INFRASTRUCTURE');
    }
  }

  return reasons;
}