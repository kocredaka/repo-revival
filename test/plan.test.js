/**
 * Tests for plan module
 * @module test/plan.test
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { generateRevivalPlan } from '../src/plan/planner.js';
import { renderPlanMarkdown, renderPlanJSON } from '../src/plan/render.js';

describe('plan module', () => {
  describe('generateRevivalPlan', () => {
    it('should generate a plan with tasks', () => {
      const analysis = {
        repository: { type: 'node' },
        signals: {
          recency: 400, // > 1 year
          cadence: 0.2,
          busFactor: 1,
          topContributorPercent: 95
        },
        health: {
          hasReadme: false,
          hasLicense: false,
          hasContributing: false,
          hasCodeOfConduct: false,
          hasCI: false,
          hasTests: false
        },
        dependencies: {
          staleness: 75,
          hasLockfile: false
        },
        score: {
          vitality: 25,
          reasonCodes: ['NO_README', 'NO_LICENSE', 'NO_CI', 'STALE_DEPS']
        }
      };
      
      const plan = generateRevivalPlan(analysis);
      
      assert(plan.tasks.length > 0, 'Should generate tasks');
      assert(plan.notDoing.length > 0, 'Should generate not-doing list');
      assert(plan.generatedAt, 'Should have generation timestamp');
      assert.strictEqual(plan.analysisSummary.vitalityScore, 25);
      assert.strictEqual(plan.analysisSummary.repositoryType, 'node');
    });
    
    it('should prioritize tasks correctly', () => {
      const analysis = {
        repository: { type: 'node' },
        signals: { recency: 400, cadence: 0.2, busFactor: 1, topContributorPercent: 95 },
        health: { hasReadme: false, hasLicense: false, hasContributing: false, hasCodeOfConduct: false, hasCI: false, hasTests: false },
        dependencies: { staleness: 75, hasLockfile: false },
        score: { vitality: 25, reasonCodes: [] }
      };
      
      const plan = generateRevivalPlan(analysis);
      
      const p0Tasks = plan.tasks.filter(t => t.priority === 'P0');
      const p1Tasks = plan.tasks.filter(t => t.priority === 'P1');
      const p2Tasks = plan.tasks.filter(t => t.priority === 'P2');
      
      assert(p0Tasks.length > 0, 'Should have P0 tasks for critical issues');
      assert(p1Tasks.length > 0, 'Should have P1 tasks for important issues');
      assert(p2Tasks.length > 0, 'Should have P2 tasks for enhancements');
    });
    
    it('should estimate effort correctly', () => {
      const analysis = {
        repository: { type: 'node' },
        signals: { recency: 400, cadence: 0.2, busFactor: 1, topContributorPercent: 95 },
        health: { hasReadme: false, hasLicense: false, hasContributing: false, hasCodeOfConduct: false, hasCI: false, hasTests: false },
        dependencies: { staleness: 75, hasLockfile: false },
        score: { vitality: 25, reasonCodes: [] }
      };
      
      const plan = generateRevivalPlan(analysis);
      
      for (const task of plan.tasks) {
        assert(['S', 'M', 'L'].includes(task.effort), `Task ${task.id} should have valid effort`);
      }
    });
    
    it('should handle different repository types', () => {
      const repoTypes = ['node', 'python', 'mixed', 'unknown'];
      
      for (const repoType of repoTypes) {
        const analysis = {
          repository: { type: repoType },
          signals: { recency: 100, cadence: 1, busFactor: 2, topContributorPercent: 60 },
          health: { hasReadme: true, hasLicense: true, hasContributing: false, hasCodeOfConduct: false, hasCI: false, hasTests: false },
          dependencies: { staleness: 30, hasLockfile: repoType === 'node' },
          score: { vitality: 60, reasonCodes: [] }
        };
        
        const plan = generateRevivalPlan(analysis);
        assert(plan.tasks.length > 0, `Should generate tasks for ${repoType} repo`);
        assert.strictEqual(plan.analysisSummary.repositoryType, repoType);
      }
    });
  });
  
  describe('renderPlanMarkdown', () => {
    it('should render markdown with all sections', () => {
      const plan = {
        tasks: [
          {
            id: 'test-task',
            description: 'Test task',
            priority: 'P0',
            effort: 'M',
            rationale: 'Test rationale',
            category: 'test'
          }
        ],
        notDoing: [
          { item: 'Not doing this', reason: 'Test reason' }
        ],
        generatedAt: new Date().toISOString(),
        analysisSummary: {
          vitalityScore: 50,
          reasonCodes: ['TEST_CODE'],
          repositoryType: 'node'
        }
      };
      
      const markdown = renderPlanMarkdown(plan);
      
      assert(markdown.includes('# Repository Revival Plan'), 'Should have title');
      assert(markdown.includes('## Executive Summary'), 'Should have executive summary');
      assert(markdown.includes('## Priority Tasks'), 'Should have priority tasks section');
      assert(markdown.includes('## Not Doing'), 'Should have not-doing section');
      assert(markdown.includes('P0 - Critical'), 'Should have P0 section');
      assert(markdown.includes('Test task'), 'Should include task description');
      assert(markdown.includes('Not doing this'), 'Should include not-doing items');
    });
    
    it('should handle empty task lists', () => {
      const plan = {
        tasks: [],
        notDoing: [],
        generatedAt: new Date().toISOString(),
        analysisSummary: {
          vitalityScore: 90,
          reasonCodes: [],
          repositoryType: 'node'
        }
      };
      
      const markdown = renderPlanMarkdown(plan);
      
      assert(markdown.includes('No tasks in this priority level'), 'Should indicate no tasks');
      assert(markdown.includes('90.0/100'), 'Should include vitality score');
    });
    
    it('should include vitality descriptions', () => {
      const testCases = [
        { score: 90, expected: 'Healthy' },
        { score: 70, expected: 'Moderate' },
        { score: 50, expected: 'Needs Attention' },
        { score: 30, expected: 'At Risk' },
        { score: 10, expected: 'Critically Abandoned' }
      ];
      
      for (const { score, expected } of testCases) {
        const plan = {
          tasks: [],
          notDoing: [],
          generatedAt: new Date().toISOString(),
          analysisSummary: {
            vitalityScore: score,
            reasonCodes: [],
            repositoryType: 'node'
          }
        };
        
        const markdown = renderPlanMarkdown(plan);
        assert(markdown.includes(expected), `Should include "${expected}" for score ${score}`);
      }
    });
  });
  
  describe('renderPlanJSON', () => {
    it('should render valid JSON', () => {
      const plan = {
        tasks: [
          {
            id: 'test-task',
            description: 'Test task',
            priority: 'P0',
            effort: 'M',
            rationale: 'Test rationale',
            category: 'test'
          }
        ],
        notDoing: [
          { item: 'Not doing this', reason: 'Test reason' }
        ],
        generatedAt: new Date().toISOString(),
        analysisSummary: {
          vitalityScore: 50,
          reasonCodes: ['TEST_CODE'],
          repositoryType: 'node'
        }
      };
      
      const json = renderPlanJSON(plan);
      
      assert.doesNotThrow(() => JSON.parse(json), 'Should produce valid JSON');
      const parsed = JSON.parse(json);
      assert.strictEqual(parsed.tasks.length, 1);
      assert.strictEqual(parsed.notDoing.length, 1);
      assert.strictEqual(parsed.analysisSummary.vitalityScore, 50);
    });
  });
});