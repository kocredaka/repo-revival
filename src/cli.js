/**
 * CLI interface for Repo Revival
 * @module cli
 */

/**
 * Parse command line arguments
 * @param {string[]} argv - Command line arguments
 * @returns {object} Parsed arguments
 */
export function parseArgs(argv) {
  // Handle version and help flags that can appear before command
  if (argv.includes('--version') || argv.includes('-v')) {
    return { command: 'version' };
  }
  
  if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) {
    return { command: 'help' };
  }

  const command = argv[0];
  const args = argv.slice(1);
  const options = {};
  let pathFound = false;

  // Parse options - handle flags in any position
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--json') {
      options.json = true;
    } else if (arg === '--in-place') {
      options.inPlace = true;
    } else if (arg === '--commit') {
      options.commit = true;
    } else if (arg === '--help' || arg === '-h') {
      return { command: 'help' };
    } else if (arg === '--version' || arg === '-v') {
      return { command: 'version' };
    } else if (arg.startsWith('--')) {
      // Unknown option
      console.error(`Unknown option: ${arg}`);
      process.exit(2);
    } else if (!pathFound) {
      // First positional argument is the path/URL
      options.pathOrUrl = arg;
      pathFound = true;
    } else {
      // Ignore additional positional arguments
      console.warn(`Warning: Ignoring extra argument: ${arg}`);
    }
  }

  return { command, args: [], options };
}

/**
 * Print help text
 */
export function printHelp() {
  console.log(`
Repo Revival - Analyze and revive abandoned repositories

Usage:
  revive <command> [options] [path-or-url]

Commands:
  analyze    Analyze repository health and generate vitality score
  plan       Generate prioritized revival plan from analysis
  scaffold   Scaffold revival artifacts (CI, docs, templates)
  report     Generate combined report (analysis + plan + scaffold)

Options:
  --json           Output JSON instead of human-readable format
  --in-place       Scaffold: Write directly to repository (use with caution)
  --commit         Scaffold: Commit changes to local git branch (revival/scaffold)
  --help, -h       Show this help message
  --version, -v    Show version

Examples:
  revive analyze https://github.com/user/abandoned-repo
  revive analyze ./local/repo --json
  revive plan ./local/repo
  revive scaffold ./local/repo --commit
  revive scaffold ./local/repo --in-place --commit
  revive analyze --help
`);
}

/**
 * Print version
 */
export async function printVersion() {
  const fs = await import('fs/promises');
  const pkg = JSON.parse(
    await fs.readFile(new URL('../package.json', import.meta.url), 'utf-8')
  );
  console.log(`repo-revival v${pkg.version}`);
}

/**
 * Format analysis results for human-readable output
 * @param {object} analysis - Analysis results
 * @returns {string} Formatted output
 */
function formatAnalysisHumanReadable(analysis) {
  const { repository, signals, health, dependencies, score } = analysis;
  
  const vitalityEmoji = score.vitality >= 70 ? '🟢' : 
                       score.vitality >= 40 ? '🟡' : 
                       '🔴';
  
  return `📊 Repository Analysis Report
${'='.repeat(50)}

${vitalityEmoji} **Vitality Score: ${score.vitality}/100**

**Repository:** ${repository.path}${repository.url ? ` (${repository.url})` : ''}
**Type:** ${repository.type.toUpperCase()}

## Health Check
${health.hasReadme ? '✅' : '❌'} README.md ${health.hasReadme ? 'present' : 'missing'}
${health.hasLicense ? '✅' : '❌'} LICENSE ${health.hasLicense ? 'present' : 'missing'}
${health.hasContributing ? '✅' : '❌'} CONTRIBUTING.md ${health.hasContributing ? 'present' : 'missing'}
${health.hasCodeOfConduct ? '✅' : '❌'} CODE_OF_CONDUCT.md ${health.hasCodeOfConduct ? 'present' : 'missing'}
${health.hasCI ? '✅' : '❌'} CI configuration ${health.hasCI ? 'present' : 'missing'}
${health.hasTests ? '✅' : '❌'} Tests ${health.hasTests ? 'present' : 'missing'}

## Activity Signals
📅 **Last commit:** ${signals.recency.toFixed(1)} days ago
📈 **Commit cadence:** ${signals.cadence.toFixed(1)} commits/month (last year)
👥 **Bus factor:** ${signals.busFactor} ${signals.busFactor <= 1 ? '🚨 (high risk)' : signals.busFactor <= 2 ? '⚠️ (medium risk)' : '✅ (low risk)'}
👑 **Top contributor:** ${signals.topContributorPercent.toFixed(0)}% of commits
${signals.historyCapped ? '⚠️ **History limited:** analyzed from a depth-limited clone (most recent 200 commits)\n' : ''}

## Dependencies
📦 **Dependency freshness:** ${dependencies.staleness}/100 ${dependencies.staleness >= 60 ? '✅' : dependencies.staleness >= 30 ? '⚠️' : '❌'}
${dependencies.lockfileAge ? `🔒 **Lockfile age:** ${dependencies.lockfileAge.toFixed(1)} days` : '🔓 No lockfile detected'}
${dependencies.engineMismatch ? '❌ Engine requirements mismatch' : '✅ Engine requirements compatible'}

## Issues Identified
${score.reasonCodes && score.reasonCodes.length > 0 
  ? score.reasonCodes.map(code => `• ${formatReasonCode(code)}`).join('\n')
  : '• No critical issues identified'}

## Next Steps
Run \`revive plan ${repository.path}\` to generate a prioritized revival plan.
Run \`revive scaffold ${repository.path}\` to scaffold revival artifacts.
`;
}

/**
 * Format reason code into human-readable description
 * @param {string} code - Reason code
 * @returns {string} Human-readable description
 */
function formatReasonCode(code) {
  const descriptions = {
    INACTIVE_2Y: 'Inactive for over 2 years',
    INACTIVE_6M: 'Inactive for over 6 months',
    INACTIVE_3M: 'Inactive for over 3 months',
    LOW_CADENCE: 'Very low commit cadence',
    SINGLE_MAINTAINER: 'Single maintainer (bus factor 1)',
    NO_CONTRIBUTORS: 'No contributors found',
    NO_README: 'Missing README documentation',
    NO_LICENSE: 'Missing license file',
    NO_CI: 'No continuous integration setup',
    NO_TESTS: 'No test suite',
    STALE_COMMITS: 'Inactive for extended period',
    LOW_BUS_FACTOR: 'Too few contributors',
    DOMINANT_CONTRIBUTOR: 'Single contributor dominates',
    STALE_DEPS: 'Outdated dependencies',
    NO_LOCKFILE: 'No lockfile for reproducible builds',
    ENGINE_MISMATCH: 'Engine requirements mismatch',
    NO_CONTRIBUTING: 'Missing contribution guidelines',
    NO_CODE_OF_CONDUCT: 'Missing code of conduct',
    RECENTLY_ACTIVE: 'Recently active',
    HIGH_CADENCE: 'High commit cadence',
    HEALTHY_CONTRIBUTORS: 'Healthy contributor spread',
    GOOD_INFRASTRUCTURE: 'Good CI and test infrastructure'
  };
  
  return descriptions[code] || code;
}

/**
 * Run the CLI
 * @param {string[]} argv - Command line arguments
 * @returns {Promise<number>} Exit code (0=success, 1=error, 2=invalid args)
 */
export async function runCLI(argv) {
  try {
    const { command, options } = parseArgs(argv);

    switch (command) {
      case 'help':
        printHelp();
        return 0;

      case 'version':
        await printVersion();
        return 0;

      case 'analyze': {
        if (!options.pathOrUrl) {
          console.error('Error: Path or URL required for analyze command');
          console.error('Usage: revive analyze <path-or-url>');
          return 2;
        }
        
        // Import dynamically to avoid circular dependencies
        const { analyzeRepository } = await import('./analyze/index.js');
        const result = await analyzeRepository(options.pathOrUrl);
        
        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          // Format human-readable output
          console.log(formatAnalysisHumanReadable(result));
        }
        return 0;
      }

      case 'plan': {
        if (!options.pathOrUrl) {
          console.error('Error: Path or URL required for plan command');
          console.error('Usage: revive plan <path-or-url>');
          return 2;
        }
        
        // First analyze, then generate plan
        const { analyzeRepository } = await import('./analyze/index.js');
        const { generatePlan } = await import('./plan/index.js');
        
        const analysis = await analyzeRepository(options.pathOrUrl);
        const plan = await generatePlan(analysis, { json: options.json });
        
        console.log(plan);
        return 0;
      }

      case 'scaffold': {
        if (!options.pathOrUrl) {
          console.error('Error: Path or URL required for scaffold command');
          console.error('Usage: revive scaffold <path-or-url> [--in-place] [--commit]');
          return 2;
        }
        
        // Analyze to get repository type
        const { analyzeRepository } = await import('./analyze/index.js');
        const { scaffoldRepository } = await import('./scaffold/index.js');
        
        const analysis = await analyzeRepository(options.pathOrUrl);
        
        // Check for destructive operation
        if (options.inPlace) {
          console.warn('⚠️  WARNING: --in-place flag will write directly to the repository.');
          console.warn('   This operation cannot be undone automatically.');
          console.warn('   Consider omitting --in-place to create a copy first.');
          console.warn('   Press Ctrl+C to cancel, or wait 3 seconds to continue...');
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
        
        const result = await scaffoldRepository(analysis.repository.path, {
          inPlace: options.inPlace,
          commit: options.commit,
          repoType: analysis.repository.type
        });
        
        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          // Human-readable output
          console.log(`📦 Scaffolding complete!`);
          console.log(`📍 Working path: ${result.workingPath}`);
          console.log(`📝 Applied ${result.appliedTemplates.length} templates:`);
          
          for (const template of result.appliedTemplates) {
            console.log(`   ✓ ${template.path}`);
          }
          
          if (result.skippedFiles.length > 0) {
            console.log(`\n⚠️  Skipped ${result.skippedFiles.length} files:`);
            for (const skipped of result.skippedFiles) {
              console.log(`   ○ ${skipped.path} (${skipped.reason})`);
            }
          }
          
          if (result.commit?.success) {
            console.log(`\n✅ Committed to branch: ${result.commit.branch}`);
            console.log(`   Commit: ${result.commit.commit}`);
          } else if (result.commit) {
            console.log(`\n⚠️  Commit failed: ${result.commit.error}`);
          }
          
          if (result.diffSummary.canDiff) {
            console.log(`\n📊 Diff summary:`);
            console.log(`   Added: ${result.diffSummary.added.length} files`);
            console.log(`   Modified: ${result.diffSummary.modified.length} files`);
            console.log(`   Total changes: ${result.diffSummary.totalChanges}`);
          }
          
          if (!result.inPlace && !options.inPlace) {
            console.log(`\n💡 Tip: Use --in-place flag to write directly to the source repository`);
            console.log(`💡 Tip: Use --commit flag to create a git branch with changes`);
          }
        }
        return 0;
      }

      case 'report': {
        if (!options.pathOrUrl) {
          console.error('Error: Path or URL required for report command');
          console.error('Usage: revive report <path-or-url>');
          return 2;
        }
        
        // Import modules
        const { analyzeRepository } = await import('./analyze/index.js');
        const { generateRevivalPlan } = await import('./plan/planner.js');
        const { generateCombinedReport } = await import('./report/index.js');
        
        // Run analysis
        const analysis = await analyzeRepository(options.pathOrUrl);
        
        // Generate plan object
        const plan = generateRevivalPlan(analysis);
        
        // Generate report
        const report = await generateCombinedReport(analysis, plan, null, {
          json: options.json
        });
        
        console.log(report);
        return 0;
      }

      default:
        console.error(`Error: Unknown command '${command}'`);
        printHelp();
        return 2;
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    if (process.env.DEBUG) {
      console.error(error.stack);
    }
    return 1;
  }
}