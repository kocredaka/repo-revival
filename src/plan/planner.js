/**
 * Revival task planner
 * @module plan/planner
 */

/**
 * Generate a revival plan from analysis results
 * @param {object} analysis - Analysis results from analyzeRepository
 * @returns {object} Revival plan with prioritized tasks
 */
export function generateRevivalPlan(analysis) {
  const tasks = generateTasks(analysis);
  const prioritizedTasks = prioritizeTasks(tasks);
  const tasksWithEffort = estimateEffort(prioritizedTasks);
  const notDoing = generateNotDoingList(analysis);
  
  return {
    tasks: tasksWithEffort,
    notDoing,
    generatedAt: new Date().toISOString(),
    analysisSummary: {
      vitalityScore: analysis.score.vitality,
      reasonCodes: analysis.score.reasonCodes,
      repositoryType: analysis.repository.type
    }
  };
}

/**
 * Generate tasks based on analysis signals
 * @param {object} analysis - Analysis results
 * @returns {Array} Array of tasks
 */
function generateTasks(analysis) {
  const tasks = [];
  
  // Critical tasks (P0) based on severe issues
  if (analysis.signals.recency > 365) { // > 1 year since last commit
    tasks.push({
      id: 'revive-basics',
      description: 'Establish basic revival infrastructure',
      rationale: `Repository has been inactive for ${Math.floor(analysis.signals.recency / 30)} months. Need to signal revival intent.`,
      category: 'infrastructure'
    });
  }
  
  if (!analysis.health.hasReadme || analysis.health.readmeSize < 500) {
    tasks.push({
      id: 'improve-readme',
      description: 'Improve or create comprehensive README.md',
      rationale: 'README is missing or too brief. Good documentation is critical for new contributors.',
      category: 'documentation'
    });
  }
  
  if (!analysis.health.hasLicense) {
    tasks.push({
      id: 'add-license',
      description: 'Add MIT license file',
      rationale: 'Open source projects require clear licensing for contributors and users.',
      category: 'legal'
    });
  }
  
  if (analysis.signals.busFactor <= 1) {
    tasks.push({
      id: 'improve-bus-factor',
      description: 'Improve contributor diversity and reduce bus factor',
      rationale: `Bus factor is ${analysis.signals.busFactor} (very low). Project is vulnerable to single point of failure.`,
      category: 'community'
    });
  }
  
  // Important tasks (P1) based on significant issues
  if (!analysis.health.hasContributing) {
    tasks.push({
      id: 'add-contributing',
      description: 'Create CONTRIBUTING.md guidelines',
      rationale: 'Clear contribution guidelines help new contributors get started.',
      category: 'documentation'
    });
  }
  
  if (!analysis.health.hasCI) {
    tasks.push({
      id: 'add-ci',
      description: 'Add CI/CD pipeline',
      rationale: 'Continuous integration ensures code quality and prevents regressions.',
      category: 'infrastructure'
    });
  }
  
  if (!analysis.health.hasTests) {
    tasks.push({
      id: 'add-tests',
      description: 'Add test suite',
      rationale: 'Tests provide confidence for changes and help prevent bugs.',
      category: 'code-quality'
    });
  }
  
  if (analysis.dependencies.staleness > 50) {
    tasks.push({
      id: 'update-deps',
      description: 'Update outdated dependencies',
      rationale: `Dependencies are ${analysis.dependencies.staleness}% stale. Security and compatibility risks.`,
      category: 'maintenance'
    });
  }
  
  if (!analysis.health.hasCodeOfConduct) {
    tasks.push({
      id: 'add-coc',
      description: 'Add Code of Conduct',
      rationale: 'Code of Conduct creates a welcoming environment for all contributors.',
      category: 'community'
    });
  }
  
  // Enhancement tasks (P2) based on minor issues
  if (analysis.signals.cadence < 0.5) { // < 0.5 commits per month
    tasks.push({
      id: 'increase-cadence',
      description: 'Establish regular release cadence',
      rationale: 'Low commit cadence suggests project stagnation.',
      category: 'community'
    });
  }
  
  if (analysis.repository.type === 'mixed' || analysis.repository.type === 'unknown') {
    tasks.push({
      id: 'clarify-tech-stack',
      description: 'Clarify technology stack and build process',
      rationale: 'Mixed or unknown project type makes contribution difficult.',
      category: 'documentation'
    });
  }
  
  // Add project-type specific tasks
  if (analysis.repository.type === 'node') {
    tasks.push({
      id: 'update-node-engines',
      description: 'Update Node.js engine requirements in package.json',
      rationale: 'Keep engine requirements current for compatibility.',
      category: 'maintenance'
    });
    
    if (!analysis.dependencies.hasLockfile) {
      tasks.push({
        id: 'add-lockfile',
        description: 'Add package-lock.json for reproducible builds',
        rationale: 'Lockfiles ensure consistent dependency versions.',
        category: 'infrastructure'
      });
    }
  }
  
  if (analysis.repository.type === 'python') {
    tasks.push({
      id: 'modernize-pyproject',
      description: 'Modernize pyproject.toml configuration',
      rationale: 'Modern Python tooling improves developer experience.',
      category: 'maintenance'
    });
  }
  
  return tasks;
}

/**
 * Assign priorities to tasks (P0/P1/P2)
 * @param {Array} tasks - Array of tasks
 * @returns {Array} Tasks with priority assigned
 */
function prioritizeTasks(tasks) {
  // Priority mapping based on task ID patterns
  const priorityRules = {
    P0: [
      'revive-basics',
      'improve-readme',
      'add-license',
      'improve-bus-factor'
    ],
    P1: [
      'add-contributing',
      'add-ci',
      'add-tests',
      'update-deps',
      'add-coc'
    ],
    P2: [
      'increase-cadence',
      'clarify-tech-stack',
      'update-node-engines',
      'add-lockfile',
      'modernize-pyproject'
    ]
  };
  
  return tasks.map(task => {
    // Find which priority this task belongs to
    let priority = 'P2'; // Default
    for (const [pri, ids] of Object.entries(priorityRules)) {
      if (ids.includes(task.id)) {
        priority = pri;
        break;
      }
    }
    
    return {
      ...task,
      priority
    };
  });
}

/**
 * Estimate effort for each task (S/M/L)
 * @param {Array} tasks - Tasks with priority
 * @returns {Array} Tasks with effort estimates
 */
function estimateEffort(tasks) {
  // Effort mapping based on task ID and category
  const effortRules = {
    S: [
      'add-license',
      'add-coc',
      'add-lockfile'
    ],
    M: [
      'improve-readme',
      'add-contributing',
      'update-deps',
      'update-node-engines',
      'modernize-pyproject'
    ],
    L: [
      'revive-basics',
      'improve-bus-factor',
      'add-ci',
      'add-tests',
      'increase-cadence',
      'clarify-tech-stack'
    ]
  };
  
  return tasks.map(task => {
    // Find which effort level this task belongs to
    let effort = 'M'; // Default
    for (const [eff, ids] of Object.entries(effortRules)) {
      if (ids.includes(task.id)) {
        effort = eff;
        break;
      }
    }
    
    return {
      ...task,
      effort
    };
  });
}

/**
 * Generate explicit "not doing" list
 * @param {object} analysis - Analysis results
 * @returns {Array} Items not being addressed in this revival
 */
function generateNotDoingList(analysis) {
  const notDoing = [
    {
      item: 'Rewriting the entire codebase',
      reason: 'Focus on incremental improvements rather than risky rewrites'
    },
    {
      item: 'Adding features unrelated to revival',
      reason: 'Priority is on project health, not new functionality'
    },
    {
      item: 'Changing core architecture without clear need',
      reason: 'Avoid breaking changes for existing users'
    },
    {
      item: 'Maintaining compatibility with very old dependencies',
      reason: 'Revival focuses on modern, secure, and maintainable versions'
    }
  ];
  
  // Add type-specific exclusions
  if (analysis.repository.type === 'node') {
    notDoing.push({
      item: 'Adding TypeScript if not already used',
      reason: 'TypeScript adoption is a major change beyond revival scope'
    });
  }
  
  if (analysis.repository.type === 'python') {
    notDoing.push({
      item: 'Migrating between Python 2 and 3',
      reason: 'Python 2 is EOL; revival assumes Python 3 compatibility'
    });
  }
  
  return notDoing;
}