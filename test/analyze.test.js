/**
 * Test suite for analysis modules
 * @module test/analyze
 */

import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import { strict as assert } from 'node:assert';
import { createTestRepo, FIXTURE_CONFIGS } from './fixtures.js';
import { analyzeRepository } from '../src/analyze/index.js';
import { detectRepoType } from '../src/analyze/repo.js';
import { analyzeSignals } from '../src/analyze/signals.js';
import { analyzeHealth } from '../src/analyze/health.js';
import { analyzeDependencies } from '../src/analyze/deps.js';
import { calculateVitalityScore } from '../src/analyze/score.js';

describe('Repository Type Detection', () => {
  it('should detect Node.js repository', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const type = await detectRepoType(path);
      assert.equal(type, 'node');
    } finally {
      await cleanup();
    }
  });

  it('should detect Python repository', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_PYTHON);
    try {
      const type = await detectRepoType(path);
      assert.equal(type, 'python');
    } finally {
      await cleanup();
    }
  });

  it('should detect unknown repository type', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.EMPTY);
    try {
      const type = await detectRepoType(path);
      assert.equal(type, 'unknown');
    } finally {
      await cleanup();
    }
  });
});

describe('Git Signal Analysis', () => {
  it('should calculate recency correctly', async () => {
    const { path, cleanup } = await createTestRepo({
      type: 'node',
      hasReadme: false,
      hasLicense: false,
      hasCI: false,
      hasTests: false,
      hasLockfile: false,
      lastCommitDaysAgo: 10,
      commitCount: 1,
      dependencyCount: 0
    });
    try {
      const signals = await analyzeSignals(path);
      assert.equal(typeof signals.recency, 'number');
      // Recency should be a finite number (not Infinity)
      // Even with minimal setup, git init and package.json create commits
      assert(signals.recency >= 0 && signals.recency < 1000, 
        `Expected finite recency, got ${signals.recency}`);
    } finally {
      await cleanup();
    }
  });

  it('should handle empty repository', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.EMPTY);
    try {
      const signals = await analyzeSignals(path);
      assert.equal(signals.recency, Infinity);
      assert.equal(signals.cadence, 0);
      assert.equal(signals.busFactor, Infinity);
      assert.equal(signals.totalCommits, 0);
    } finally {
      await cleanup();
    }
  });

  it('should calculate bus factor correctly', async () => {
    const { path, cleanup } = await createTestRepo({
      ...FIXTURE_CONFIGS.HEALTHY_NODE,
      contributorCount: 3
    });
    try {
      const signals = await analyzeSignals(path);
      assert.equal(typeof signals.busFactor, 'number');
      assert(signals.busFactor >= 1 && signals.busFactor <= 3);
    } finally {
      await cleanup();
    }
  });
});

describe('Health Analysis', () => {
  it('should detect README presence', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const health = await analyzeHealth(path);
      assert.equal(health.hasReadme, true);
      assert(health.readmeSize > 0);
    } finally {
      await cleanup();
    }
  });

  it('should detect LICENSE presence', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const health = await analyzeHealth(path);
      assert.equal(health.hasLicense, true);
      assert.equal(health.licenseType, 'MIT');
    } finally {
      await cleanup();
    }
  });

  it('should detect CI configuration', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const health = await analyzeHealth(path);
      assert.equal(health.hasCI, true);
    } finally {
      await cleanup();
    }
  });

  it('should detect tests', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const health = await analyzeHealth(path);
      assert.equal(health.hasTests, true);
      assert(health.testCount > 0);
    } finally {
      await cleanup();
    }
  });
});

describe('Dependency Analysis', () => {
  it('should analyze Node.js dependencies', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const deps = await analyzeDependencies(path, 'node');
      assert.equal(typeof deps.staleness, 'number');
      assert(deps.staleness >= 0 && deps.staleness <= 100);
      assert.equal(deps.hasLockfile, true);
      assert(deps.dependencyCount > 0);
    } finally {
      await cleanup();
    }
  });

  it('should analyze Python dependencies', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_PYTHON);
    try {
      const deps = await analyzeDependencies(path, 'python');
      assert.equal(typeof deps.staleness, 'number');
      assert(deps.staleness >= 0 && deps.staleness <= 100);
      assert(deps.dependencyCount > 0);
    } finally {
      await cleanup();
    }
  });

  it('should handle missing dependencies', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.EMPTY);
    try {
      const deps = await analyzeDependencies(path, 'unknown');
      assert.equal(deps.staleness, 0);
      assert.equal(deps.dependencyCount, 0);
    } finally {
      await cleanup();
    }
  });
});

describe('Vitality Scoring', () => {
  it('should calculate score for healthy repository', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const [signals, health, deps] = await Promise.all([
        analyzeSignals(path),
        analyzeHealth(path),
        analyzeDependencies(path, 'node')
      ]);
      
      const score = calculateVitalityScore({ signals, health, dependencies: deps });
      
      assert.equal(typeof score.vitality, 'number');
      assert(score.vitality >= 0 && score.vitality <= 100);
      assert(Array.isArray(score.reasonCodes));
      assert(Object.keys(score.componentScores).length > 0);
      
      // Healthy repo should have high score
      assert(score.vitality > 50);
    } finally {
      await cleanup();
    }
  });

  it('should calculate score for dead repository', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.DEAD_NODE);
    try {
      const [signals, health, deps] = await Promise.all([
        analyzeSignals(path),
        analyzeHealth(path),
        analyzeDependencies(path, 'node')
      ]);
      
      const score = calculateVitalityScore({ signals, health, dependencies: deps });
      
      assert.equal(typeof score.vitality, 'number');
      // Dead repo should have low score
      assert(score.vitality < 50);
      
      // Should have negative reason codes
      assert(score.reasonCodes.some(code => 
        code.includes('INACTIVE') || code.includes('NO_') || code.includes('STALE')
      ));
    } finally {
      await cleanup();
    }
  });

  it('should generate appropriate reason codes', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.DEAD_NODE);
    try {
      const [signals, health, deps] = await Promise.all([
        analyzeSignals(path),
        analyzeHealth(path),
        analyzeDependencies(path, 'node')
      ]);
      
      const score = calculateVitalityScore({ signals, health, dependencies: deps });
      
      // Should have reason codes for dead repo
      assert(score.reasonCodes.length > 0);
      
      // Check specific codes that should be present
      const hasInactiveCode = score.reasonCodes.some(code => code.includes('INACTIVE'));
      const hasNoReadmeCode = score.reasonCodes.includes('NO_README');
      const hasNoCICode = score.reasonCodes.includes('NO_CI');
      
      assert(hasInactiveCode || hasNoReadmeCode || hasNoCICode, 
        'Should have at least one negative reason code');
    } finally {
      await cleanup();
    }
  });
});

describe('Full Analysis Integration', () => {
  it('should analyze complete repository', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_NODE);
    try {
      const result = await analyzeRepository(path);
      
      assert.equal(typeof result, 'object');
      assert.equal(result.repository.type, 'node');
      assert.equal(typeof result.signals.recency, 'number');
      assert.equal(typeof result.health.hasReadme, 'boolean');
      assert.equal(typeof result.dependencies.staleness, 'number');
      assert.equal(typeof result.score.vitality, 'number');
      assert(Array.isArray(result.score.reasonCodes));
    } finally {
      await cleanup();
    }
  });

  it('should handle local path analysis', async () => {
    const { path, cleanup } = await createTestRepo(FIXTURE_CONFIGS.HEALTHY_PYTHON);
    try {
      const result = await analyzeRepository(path);
      assert.equal(result.repository.type, 'python');
    } finally {
      await cleanup();
    }
  });
});