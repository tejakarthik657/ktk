# How to Publish KTK CLI to npm

Complete guide to publishing the KTK CLI tool to npm so everyone can use it.

## Prerequisites

### 1. Create npm Account

If you don't have an npm account:

1. Go to [npmjs.com](https://www.npmjs.com)
2. Click "Sign Up"
3. Create your account
4. Verify your email

### 2. Login to npm CLI

```bash
npm login
```

Enter your:
- Username
- Password
- Email
- One-time password (if 2FA is enabled)

Verify login:
```bash
npm whoami
```

## Pre-Publishing Checklist

### 1. Update Package Name (IMPORTANT!)

The package name `ktk-cli` might be taken. Check availability:

```bash
npm search ktk-cli
```

If taken, update [`package.json`](package.json):

```json
{
  "name": "@karthik/ktk-cli",
  // OR
  "name": "ktk-ai-blockchain-cli",
  // OR choose any unique name
}
```

**Scoped packages** (`@karthik/package`) are recommended for:
- Guaranteed availability
- Professional branding
- Easy organization

### 2. Verify package.json

Ensure these fields are correct in [`package.json`](package.json):

```json
{
  "name": "ktk-cli",  // or your chosen name
  "version": "1.0.0",
  "description": "Production-grade CLI for AI RAG + Blockchain Web3 Startups",
  "main": "dist/index.js",
  "bin": {
    "ktk": "./bin/ktk.js"
  },
  "keywords": [
    "cli",
    "ai",
    "rag",
    "blockchain",
    "web3",
    "nextjs",
    "nestjs",
    "startup",
    "ethereum",
    "smart-contracts"
  ],
  "author": "Karthik",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/karthik/ktk-cli"
  },
  "bugs": {
    "url": "https://github.com/karthik/ktk-cli/issues"
  },
  "homepage": "https://github.com/karthik/ktk-cli#readme"
}
```

### 3. Add .npmignore

Create `.npmignore` to exclude unnecessary files:

```
# Source files
src/
tsconfig.json

# Development files
.vscode/
.idea/
*.log
npm-debug.log*

# Tests
test/
*.test.ts
*.spec.ts

# Documentation (optional - you might want to include these)
DEVELOPMENT.md
CONTRIBUTING.md

# Git
.git/
.gitignore

# OS
.DS_Store
Thumbs.db
```

### 4. Build the Project

```bash
# Install dependencies
npm install

# Build TypeScript to JavaScript
npm run build
```

Verify `dist/` folder is created with compiled JavaScript.

### 5. Test Locally

```bash
# Link globally
npm link

# Test the command
ktk --version
ktk init test-project

# Verify it works
cd test-project
ls -la
```

If everything works, unlink:
```bash
npm unlink -g ktk-cli
```

## Publishing Steps

### Option 1: Standard Publishing (Recommended for First Time)

#### Step 1: Dry Run

Test what will be published without actually publishing:

```bash
npm publish --dry-run
```

This shows:
- Files that will be included
- Package size
- Any warnings

#### Step 2: Publish

```bash
npm publish
```

For scoped packages (if using `@username/package`):
```bash
npm publish --access public
```

#### Step 3: Verify

Check your package on npm:
```
https://www.npmjs.com/package/ktk-cli
```

### Option 2: Publishing with Version Management

#### Update Version

```bash
# Patch version (1.0.0 -> 1.0.1)
npm version patch

# Minor version (1.0.0 -> 1.1.0)
npm version minor

# Major version (1.0.0 -> 2.0.0)
npm version major
```

This automatically:
- Updates `package.json`
- Creates a git commit
- Creates a git tag

#### Publish

```bash
npm publish
```

#### Push to GitHub

```bash
git push
git push --tags
```

## Post-Publishing

### 1. Test Installation

From a different directory:

```bash
# Install globally
npm install -g ktk-cli

# Test
ktk --version
ktk init my-test-app
```

### 2. Create GitHub Release

1. Go to your GitHub repository
2. Click "Releases" → "Create a new release"
3. Tag: `v1.0.0`
4. Title: `KTK CLI v1.0.0 - Initial Release`
5. Description:
```markdown
## 🚀 First Release

Production-grade CLI for AI RAG + Blockchain Web3 Startups

### Features
- ✅ One-command project generation
- ✅ Next.js 14 + NestJS stack
- ✅ AI RAG engine with Qdrant
- ✅ Blockchain audit trail
- ✅ Docker infrastructure

### Installation
\`\`\`bash
npm install -g ktk-cli
ktk init my-startup
\`\`\`

### Documentation
- [Quick Start](QUICKSTART.md)
- [Setup Guide](SETUP_GUIDE.md)
- [Full Documentation](README.md)
```

### 3. Update README Badges

Add npm badges to [`README.md`](README.md):

```markdown
[![npm version](https://badge.fury.io/js/ktk-cli.svg)](https://www.npmjs.com/package/ktk-cli)
[![npm downloads](https://img.shields.io/npm/dm/ktk-cli.svg)](https://www.npmjs.com/package/ktk-cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
```

## Publishing Updates

### When to Publish Updates

**Patch (1.0.x):**
- Bug fixes
- Documentation updates
- Minor improvements

**Minor (1.x.0):**
- New features
- Non-breaking changes
- New generators

**Major (x.0.0):**
- Breaking changes
- Major refactoring
- API changes

### Update Process

```bash
# 1. Make your changes
# 2. Test thoroughly
npm run build
npm link
ktk init test-update

# 3. Update version
npm version patch  # or minor, or major

# 4. Publish
npm publish

# 5. Push to GitHub
git push
git push --tags

# 6. Create GitHub release
```

## Troubleshooting

### "Package name already exists"

**Solution:** Choose a different name or use scoped package:
```json
{
  "name": "@your-username/ktk-cli"
}
```

### "You must verify your email"

**Solution:** Check your email and click the verification link from npm.

### "You do not have permission to publish"

**Solution:** 
1. Make sure you're logged in: `npm whoami`
2. For scoped packages, use: `npm publish --access public`

### "Package size too large"

**Solution:** Add more files to `.npmignore`:
```
node_modules/
.git/
*.log
test/
```

### "Missing required field"

**Solution:** Ensure `package.json` has all required fields:
- name
- version
- description
- main
- author
- license

## Best Practices

### 1. Semantic Versioning

Follow [semver.org](https://semver.org):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes

### 2. Changelog

Create `CHANGELOG.md`:

```markdown
# Changelog

## [1.0.0] - 2026-01-12

### Added
- Initial release
- Next.js + NestJS generator
- AI RAG engine
- Blockchain integration
- Docker infrastructure

## [1.0.1] - 2026-01-13

### Fixed
- TypeScript build error
- Documentation typos
```

### 3. Testing Before Publishing

Always test:
```bash
npm run build
npm link
ktk init test-project
cd test-project
# Verify everything works
```

### 4. Documentation

Keep documentation updated:
- README.md
- CHANGELOG.md
- API documentation
- Examples

## Marketing Your Package

### 1. npm Package Page

Optimize your npm page:
- Clear description
- Good keywords
- Links to documentation
- Badges

### 2. GitHub

- Add topics/tags
- Create good README
- Add screenshots/GIFs
- Provide examples

### 3. Social Media

Share on:
- Twitter/X
- Reddit (r/javascript, r/node, r/web3)
- Dev.to
- Hacker News
- Product Hunt

### 4. Blog Post

Write a launch post:
- What problem it solves
- How it works
- Quick start guide
- Use cases

## Monitoring

### npm Stats

Check your package stats:
```
https://www.npmjs.com/package/ktk-cli
```

Shows:
- Downloads per week
- Dependents
- Versions

### GitHub Insights

Monitor:
- Stars
- Forks
- Issues
- Pull requests

## Maintenance

### Regular Updates

- Fix bugs promptly
- Add requested features
- Update dependencies
- Improve documentation

### Community

- Respond to issues
- Review pull requests
- Help users
- Build community

## Quick Reference

```bash
# First time publishing
npm login
npm run build
npm publish --dry-run
npm publish

# Updating
npm version patch
npm publish
git push --tags

# Testing
npm link
ktk init test-project

# Unpublishing (within 72 hours)
npm unpublish ktk-cli@1.0.0
```

## Support

If you encounter issues:
- [npm Support](https://www.npmjs.com/support)
- [npm Documentation](https://docs.npmjs.com)
- [npm Community](https://github.com/npm/cli/discussions)

---

**Ready to share KTK with the world!** 🚀

After publishing, anyone can use:
```bash
npm install -g ktk-cli
ktk init my-startup
```
