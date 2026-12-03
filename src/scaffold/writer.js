/**
 * Scaffold writer for file operations
 * @module scaffold/writer
 */

import { promises as fs } from 'node:fs';
import { join, dirname, basename, relative, resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { getTemplate, getTemplatesForRepoType } from './templates.js';
import { fileURLToPath } from 'node:url';

/**
 * Scaffold revival artifacts into a repository
 * @param {string} sourcePath - Source repository path
 * @param {string} targetPath - Target path (if copying, otherwise same as source for in-place)
 * @param {object} options - Scaffolding options
 * @param {boolean} options.inPlace - Write directly to source (requires confirmation)
 * @param {boolean} options.commit - Commit changes to git
 * @param {string} options.repoType - Repository type (node/python/mixed/unknown)
 * @returns {Promise<object>} Scaffold results with diff summary
 */
export async function scaffoldRepo(sourcePath, targetPath, options = {}) {
  const { inPlace = false, commit = false, repoType = 'unknown' } = options;
  
  // Validate paths
  if (!existsSync(sourcePath)) {
    throw new Error(`Source path does not exist: ${sourcePath}`);
  }
  
  let workingPath = sourcePath;
  let copied = false;
  
  // Copy repository if not in-place
  if (!inPlace) {
    workingPath = await copyRepository(sourcePath, targetPath);
    copied = true;
  }
  
  // Get templates for this repository type
  const templateDescriptors = getTemplatesForRepoType(repoType);
  const appliedTemplates = [];
  const skippedFiles = [];
  
  // Apply each template
  for (const descriptor of templateDescriptors) {
    const { name, path: templatePath } = descriptor;
    const fullPath = join(workingPath, templatePath);
    const context = {
      projectName: basename(workingPath),
      repoName: basename(workingPath),
      contactEmail: 'team@example.com',
      prerequisites: getPrerequisitesForRepoType(repoType),
      buildCommands: getBuildCommandsForRepoType(repoType)
    };
    
    try {
      // Check if file already exists
      if (existsSync(fullPath)) {
        skippedFiles.push({
          path: templatePath,
          reason: 'File already exists'
        });
        continue;
      }
      
      // Create directory if needed
      await fs.mkdir(dirname(fullPath), { recursive: true });
      
      // Get and write template
      const content = getTemplate(name, context);
      await fs.writeFile(fullPath, content, 'utf-8');
      
      appliedTemplates.push({
        name,
        path: templatePath,
        size: content.length
      });
      
    } catch (error) {
      console.warn(`Failed to apply template ${name}: ${error.message}`);
      skippedFiles.push({
        path: templatePath,
        reason: `Error: ${error.message}`
      });
    }
  }
  
  // Handle .gitignore specially (append rather than replace)
  await handleGitignore(workingPath);
  
  // Commit changes if requested
  let commitResult = null;
  if (commit) {
    commitResult = await commitChanges(workingPath, appliedTemplates);
  }
  
  // Generate diff summary
  const diffSummary = await generateDiffSummary(sourcePath, workingPath, {
    copied,
    inPlace,
    appliedTemplates,
    skippedFiles
  });
  
  return {
    success: true,
    sourcePath,
    workingPath,
    copied,
    inPlace,
    appliedTemplates,
    skippedFiles,
    commit: commitResult,
    diffSummary
  };
}

/**
 * Copy repository to target path
 * @param {string} sourcePath - Source repository path
 * @param {string} targetPath - Target path
 * @returns {Promise<string>} Path to copied repository
 */
async function copyRepository(sourcePath, targetPath) {
  if (!targetPath) {
    // Generate a temporary target path
    const timestamp = Date.now();
    // Resolve absolute path to get proper basename, especially for "." paths
    const resolvedSourcePath = resolve(sourcePath);
    const sourceName = basename(resolvedSourcePath) || 'repository';
    // Use sane naming: <source-dir-basename>-revival-<timestamp>
    targetPath = join(dirname(resolvedSourcePath), `${sourceName}-revival-${timestamp}`);
  }
  
  // Check if target exists
  if (existsSync(targetPath)) {
    throw new Error(`Target path already exists: ${targetPath}`);
  }
  
  // Copy recursively
  await copyRecursive(sourcePath, targetPath);
  
  return targetPath;
}

/**
 * Recursively copy directory
 * @param {string} src - Source path
 * @param {string} dest - Destination path
 */
async function copyRecursive(src, dest) {
  const entries = await fs.readdir(src, { withFileTypes: true });
  
  await fs.mkdir(dest, { recursive: true });
  
  for (const entry of entries) {
    const srcPath = join(src, entry.name);
    const destPath = join(dest, entry.name);
    
    // Copy .git directory for commit functionality
    if (entry.isDirectory()) {
      await copyRecursive(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

/**
 * Handle .gitignore file (append additions)
 * @param {string} repoPath - Repository path
 */
async function handleGitignore(repoPath) {
  const gitignorePath = join(repoPath, '.gitignore');
  
  try {
    let existingContent = '';
    if (existsSync(gitignorePath)) {
      existingContent = await fs.readFile(gitignorePath, 'utf-8');
    }
    
    // Get additions template
    const additions = getTemplate('GITIGNORE_ADDITIONS');
    
    // Check if additions are already present
    if (!existingContent.includes('# IDE and editor files')) {
      const newContent = existingContent + (existingContent ? '\n\n' : '') + 
        '# === Added by Repo Revival ===\n' + additions;
      
      await fs.writeFile(gitignorePath, newContent, 'utf-8');
    }
  } catch (error) {
    console.warn(`Could not update .gitignore: ${error.message}`);
  }
}

/**
 * Commit changes to git
 * @param {string} repoPath - Repository path
 * @param {Array} appliedTemplates - Applied templates
 * @returns {Promise<object>} Commit result
 */
async function commitChanges(repoPath, appliedTemplates) {
  try {
    // Check if we're in a git repository
    if (!existsSync(join(repoPath, '.git'))) {
      return { success: false, error: 'Not a git repository' };
    }
    
    // Create or checkout revival branch
    const branchName = 'revival/scaffold';
    const branchExists = await gitBranchExists(repoPath, branchName);
    
    if (branchExists) {
      await runGit(repoPath, ['checkout', branchName]);
    } else {
      await runGit(repoPath, ['checkout', '-b', branchName]);
    }
    
    // Add all files
    await runGit(repoPath, ['add', '.']);
    
    // Check if there are any changes
    const status = await runGit(repoPath, ['status', '--porcelain']);
    if (!status.trim()) {
      return { success: false, error: 'No changes to commit' };
    }
    
    // Create commit message
    const templateNames = appliedTemplates.map(t => t.name).join(', ');
    const commitMessage = `feat: add revival scaffolding\n\nAdded: ${templateNames}`;
    
    // Commit
    await runGit(repoPath, ['commit', '-m', commitMessage]);
    
    const commitHash = await runGit(repoPath, ['rev-parse', '--short', 'HEAD']);
    
    return {
      success: true,
      branch: branchName,
      commit: commitHash.trim(),
      message: commitMessage,
      templates: appliedTemplates.length
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Check if git branch exists
 * @param {string} repoPath - Repository path
 * @param {string} branchName - Branch name
 * @returns {Promise<boolean>} True if branch exists
 */
async function gitBranchExists(repoPath, branchName) {
  try {
    const branches = await runGit(repoPath, ['branch', '--list']);
    return branches.includes(branchName);
  } catch {
    return false;
  }
}

/**
 * Run git command
 * @param {string} repoPath - Repository path
 * @param {string[]} args - Git arguments
 * @returns {Promise<string>} Command output
 */
function runGit(repoPath, args) {
  return new Promise((resolve, reject) => {
    const child = spawn('git', args, {
      cwd: repoPath,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    
    let stdout = '';
    let stderr = '';
    
    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    
    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    child.on('close', (code) => {
      if (code === 0) {
        resolve(stdout);
      } else {
        reject(new Error(`git ${args[0]} failed: ${stderr || 'Unknown error'}`));
      }
    });
    
    child.on('error', reject);
  });
}

/**
 * Generate diff summary between source and working copy
 * @param {string} sourcePath - Original source path
 * @param {string} workingPath - Working path with changes
 * @param {object} metadata - Additional metadata
 * @returns {Promise<object>} Diff summary
 */
async function generateDiffSummary(sourcePath, workingPath, metadata) {
  const { appliedTemplates, skippedFiles, copied, inPlace } = metadata;
  
  if (!copied && !inPlace) {
    // No copy was made, can't diff
    return {
      canDiff: false,
      reason: 'No copy was created (in-place mode without actual write)'
    };
  }
  
  try {
    // Simple diff by comparing file lists and sizes
    const sourceFiles = await getFileTree(sourcePath);
    const workingFiles = await getFileTree(workingPath);
    
    const added = [];
    const modified = [];
    
    // Find added files (in working but not in source)
    for (const file of workingFiles) {
      const inSource = sourceFiles.find(f => f.path === file.path);
      if (!inSource) {
        added.push(file);
      } else if (inSource.size !== file.size) {
        modified.push(file);
      }
    }
    
    return {
      canDiff: true,
      added: added.map(f => ({
        path: f.path,
        size: f.size,
        type: f.type
      })),
      modified: modified.map(f => ({
        path: f.path,
        oldSize: sourceFiles.find(sf => sf.path === f.path)?.size || 0,
        newSize: f.size,
        type: f.type
      })),
      templatesApplied: appliedTemplates.length,
      filesSkipped: skippedFiles.length,
      totalChanges: added.length + modified.length
    };
  } catch (error) {
    return {
      canDiff: false,
      reason: `Diff generation failed: ${error.message}`,
      templatesApplied: appliedTemplates.length,
      filesSkipped: skippedFiles.length
    };
  }
}

/**
 * Get file tree with metadata
 * @param {string} path - Directory path
 * @returns {Promise<Array>} Array of file info objects
 */
async function getFileTree(path) {
  const files = [];
  
  async function scan(dir, base = '') {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const entryPath = join(dir, entry.name);
      const relativePath = join(base, entry.name);
      
      // Skip .git directory
      if (entry.name === '.git') {
        continue;
      }
      
      if (entry.isDirectory()) {
        await scan(entryPath, relativePath);
      } else {
        const stats = await fs.stat(entryPath);
        files.push({
          path: relativePath,
          size: stats.size,
          type: 'file',
          mtime: stats.mtime
        });
      }
    }
  }
  
  await scan(path);
  return files;
}

/**
 * Get prerequisites for repository type
 * @param {string} repoType - Repository type
 * @returns {string} Prerequisites description
 */
function getPrerequisitesForRepoType(repoType) {
  switch (repoType) {
    case 'node':
      return 'Node.js 20+ and npm/yarn/pnpm';
    case 'python':
      return 'Python 3.9+ and pip';
    case 'mixed':
      return 'Multiple language runtimes (check individual project requirements)';
    default:
      return 'Check project documentation for prerequisites';
  }
}

/**
 * Get build commands for repository type
 * @param {string} repoType - Repository type
 * @returns {string} Build commands
 */
function getBuildCommandsForRepoType(repoType) {
  switch (repoType) {
    case 'node':
      return 'npm install\nnpm test';
    case 'python':
      return 'pip install -r requirements.txt\npython -m pytest';
    case 'mixed':
      return '# Check project documentation for build instructions';
    default:
      return '# Build instructions not available for this project type';
  }
}