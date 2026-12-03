# Repo Revival - Product Vision

## Overview
A zero-dependency Node.js ESM CLI that analyzes abandoned open-source repositories, writes prioritized revival plans, and scaffolds restart artifacts locally. No pushing, no tokens, no runtime LLM calls.

## Target Audience
- Open source maintainers looking to revive abandoned projects
- Developers exploring stale repositories for potential contribution
- Hackathon participants needing quick project assessment
- Community managers prioritizing revitalization efforts

## Core Value Proposition
Bring dead repositories back to life through systematic analysis and actionable revival tooling, without external dependencies or runtime costs.

## User Stories

### As a maintainer
- I want to analyze an abandoned repository to understand why it died
- I want a prioritized plan for revival tasks with effort estimates
- I want starter artifacts (CI, docs, templates) to bootstrap the revival
- I want a comprehensive report combining analysis, plan, and scaffold manifest

### As a contributor
- I want to assess repository health before investing time
- I want to understand what work is needed to make a repo viable again
- I want ready-to-use templates for contributing to revival efforts

### As a hackathon participant
- I want quick, reproducible analysis of project viability
- I want zero-dependency tooling that works instantly
- I want deterministic results without LLM/API calls

## Key Differentiators
1. **Zero runtime dependencies** - Only Node.js built-ins and git CLI
2. **No external API calls** - All analysis from local git data
3. **Deterministic heuristics** - Reproducible results without LLM randomness
4. **Local-only operations** - No pushing, no PR creation, no tokens required
5. **MIT-licensed** - Fully open source for community use

## Success Metrics
- Successfully analyzes and generates revival plans for repositories last active >18 months ago
- Generates complete scaffold artifacts in under 30 seconds
- Provides accurate vitality scoring that correlates with observable repo health
- Zero runtime dependencies install and run successfully