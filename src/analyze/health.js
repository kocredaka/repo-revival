/**
 * Health indicators analysis
 * @module analyze/health
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Analyze repository health indicators
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} Health indicators
 */
export async function analyzeHealth(repoPath) {
  const [docs, ci, tests] = await Promise.all([
    checkDocumentation(repoPath),
    checkCI(repoPath),
    checkTests(repoPath)
  ]);

  return {
    hasReadme: docs.hasReadme,
    readmeSize: docs.readmeSize,
    hasLicense: docs.hasLicense,
    licenseType: docs.licenseType,
    hasContributing: docs.hasContributing,
    hasCodeOfConduct: docs.hasCodeOfConduct,
    hasCI: ci.hasCI,
    ciType: ci.ciType,
    hasTests: tests.hasTests,
    testType: tests.testType,
    testCount: tests.testCount
  };
}

/**
 * Check documentation presence and quality
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} Documentation indicators
 */
export async function checkDocumentation(repoPath) {
  const result = {
    hasReadme: false,
    readmeSize: 0,
    hasLicense: false,
    licenseType: null,
    hasContributing: false,
    hasCodeOfConduct: false
  };

  try {
    const files = await readdir(repoPath);
    
    for (const file of files) {
      const filePath = join(repoPath, file);
      const lowerFile = file.toLowerCase();
      
      // Check for README variations
      if (lowerFile.startsWith('readme')) {
        result.hasReadme = true;
        try {
          const content = await readFile(filePath, 'utf-8');
          result.readmeSize = content.length;
        } catch {
          result.readmeSize = 0;
        }
      }
      
      // Check for LICENSE variations
      if (lowerFile.startsWith('license')) {
        result.hasLicense = true;
        try {
          const content = await readFile(filePath, 'utf-8');
          if (content.includes('MIT License') || content.includes('MIT LICENSE')) {
            result.licenseType = 'MIT';
          } else if (content.includes('Apache License') || content.includes('Apache 2.0')) {
            result.licenseType = 'Apache-2.0';
          } else if (content.includes('GNU General Public License')) {
            result.licenseType = 'GPL';
          } else {
            result.licenseType = 'other';
          }
        } catch {
          result.licenseType = 'unknown';
        }
      }
      
      // Check for CONTRIBUTING
      if (lowerFile === 'contributing.md' || lowerFile === 'contributing') {
        result.hasContributing = true;
      }
      
      // Check for CODE_OF_CONDUCT
      if (lowerFile === 'code_of_conduct.md' || lowerFile === 'code-of-conduct.md' || 
          lowerFile === 'conduct.md') {
        result.hasCodeOfConduct = true;
      }
    }
  } catch (error) {
    // Ignore errors, return partial results
  }

  return result;
}

/**
 * Check CI configuration presence
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} CI indicators
 */
export async function checkCI(repoPath) {
  const result = {
    hasCI: false,
    ciType: null
  };

  const ciPaths = [
    join(repoPath, '.github', 'workflows'),
    join(repoPath, '.gitlab-ci.yml'),
    join(repoPath, '.travis.yml'),
    join(repoPath, 'circle.yml'),
    join(repoPath, 'circle.yaml'),
    join(repoPath, 'azure-pipelines.yml'),
    join(repoPath, 'Jenkinsfile'),
    join(repoPath, 'bitbucket-pipelines.yml'),
    join(repoPath, 'buildspec.yml') // AWS CodeBuild
  ];

  try {
    // Check GitHub Actions
    const workflowsPath = ciPaths[0];
    try {
      const workflows = await readdir(workflowsPath);
      if (workflows.length > 0) {
        result.hasCI = true;
        result.ciType = 'github-actions';
        return result;
      }
    } catch {}

    // Check other CI files
    for (let i = 1; i < ciPaths.length; i++) {
      try {
        await readFile(ciPaths[i], 'utf-8');
        result.hasCI = true;
        
        switch (ciPaths[i]) {
          case ciPaths[1]: result.ciType = 'gitlab-ci'; break;
          case ciPaths[2]: result.ciType = 'travis-ci'; break;
          case ciPaths[3]:
          case ciPaths[4]: result.ciType = 'circle-ci'; break;
          case ciPaths[5]: result.ciType = 'azure-pipelines'; break;
          case ciPaths[6]: result.ciType = 'jenkins'; break;
          case ciPaths[7]: result.ciType = 'bitbucket-pipelines'; break;
          case ciPaths[8]: result.ciType = 'aws-codebuild'; break;
        }
        break;
      } catch {}
    }
  } catch (error) {
    // Ignore errors
  }

  return result;
}

/**
 * Check test presence and structure
 * @param {string} repoPath - Repository path
 * @returns {Promise<object>} Test indicators
 */
export async function checkTests(repoPath) {
  const result = {
    hasTests: false,
    testType: null,
    testCount: 0
  };

  const testDirs = ['test', 'tests', '__tests__', 'spec'];
  const testFiles = ['test', 'spec', 'specs'].flatMap(prefix => [
    `${prefix}.js`, `${prefix}.ts`, `${prefix}.py`,
    `${prefix}/*.js`, `${prefix}/*.ts`, `${prefix}/*.py`
  ]);

  try {
    const files = await readdir(repoPath);
    
    // Check for test directories
    for (const dir of testDirs) {
      if (files.includes(dir)) {
        result.hasTests = true;
        result.testType = dir;
        
        // Count test files in directory
        try {
          const dirPath = join(repoPath, dir);
          const dirFiles = await readdir(dirPath);
          result.testCount = dirFiles.filter(f => 
            f.endsWith('.test.js') || f.endsWith('.test.ts') || 
            f.endsWith('.spec.js') || f.endsWith('.spec.ts') ||
            f.endsWith('_test.py') || f.endsWith('_spec.py')
          ).length;
        } catch {
          result.testCount = 0;
        }
        return result;
      }
    }

    // Check for test files at root
    const testFilesAtRoot = files.filter(f => 
      f.endsWith('.test.js') || f.endsWith('.test.ts') || 
      f.endsWith('.spec.js') || f.endsWith('.spec.ts') ||
      f.endsWith('_test.py') || f.endsWith('_spec.py')
    );

    if (testFilesAtRoot.length > 0) {
      result.hasTests = true;
      result.testType = 'root';
      result.testCount = testFilesAtRoot.length;
    }
  } catch (error) {
    // Ignore errors
  }

  return result;
}