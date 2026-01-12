# KTK CLI - npm Deployment Checklist

Quick checklist to publish KTK CLI to npm.

## ✅ Pre-Deployment Checklist

### 1. npm Account Setup
- [ ] Create npm account at [npmjs.com](https://npmjs.com)
- [ ] Verify email address
- [ ] Enable 2FA (recommended)
- [ ] Login via CLI: `npm login`

### 2. Package Configuration
- [ ] Update `package.json` author field
- [ ] Update repository URLs (replace `your-username`)
- [ ] Choose unique package name (check with `npm search ktk-cli`)
- [ ] Verify version number (start with `1.0.0`)
- [ ] Add keywords for discoverability

### 3. Code Quality
- [ ] All TypeScript files compile without errors
- [ ] No console.log statements in production code
- [ ] Error handling implemented
- [ ] Documentation is complete

### 4. Build & Test
- [ ] Run `npm install` successfully
- [ ] Run `npm run build` successfully
- [ ] `dist/` folder is created
- [ ] Test locally with `npm link`
- [ ] Create test project: `ktk init test-project`
- [ ] Verify generated project works

### 5. Files & Ignore
- [ ] `.npmignore` file created
- [ ] `.gitignore` file created
- [ ] Only necessary files will be published
- [ ] Check with `npm publish --dry-run`

## 📦 Deployment Steps

### Step 1: Final Build
```bash
npm install
npm run build
```

### Step 2: Version Check
```bash
# Current version
npm version

# Update if needed
npm version patch  # 1.0.0 -> 1.0.1
```

### Step 3: Dry Run
```bash
npm publish --dry-run
```

**Review output:**
- Package size (should be < 10MB)
- Files included
- No warnings

### Step 4: Publish
```bash
# Standard package
npm publish

# OR for scoped package (@username/ktk-cli)
npm publish --access public
```

### Step 5: Verify
```bash
# Check on npm
open https://www.npmjs.com/package/ktk-cli

# Test installation
npm install -g ktk-cli
ktk --version
```

## 🚀 Post-Deployment

### Immediate Actions
- [ ] Test global installation: `npm install -g ktk-cli`
- [ ] Verify command works: `ktk init test-app`
- [ ] Create GitHub release with tag `v1.0.0`
- [ ] Update README with npm badges
- [ ] Tweet/share announcement

### Documentation
- [ ] Update README with installation instructions
- [ ] Add npm package link
- [ ] Create CHANGELOG.md
- [ ] Update examples

### Marketing
- [ ] Share on Twitter/X
- [ ] Post on Reddit (r/javascript, r/node)
- [ ] Submit to Product Hunt
- [ ] Write blog post
- [ ] Share in Discord/Slack communities

## 🔄 Future Updates

### For Bug Fixes (Patch)
```bash
# Fix the bug
npm version patch
npm publish
git push --tags
```

### For New Features (Minor)
```bash
# Add the feature
npm version minor
npm publish
git push --tags
```

### For Breaking Changes (Major)
```bash
# Make breaking changes
npm version major
npm publish
git push --tags
```

## 🆘 Troubleshooting

### "Package name already exists"
```bash
# Option 1: Use scoped package
# Update package.json: "name": "@your-username/ktk-cli"

# Option 2: Choose different name
# Update package.json: "name": "ktk-ai-blockchain-cli"
```

### "Build fails"
```bash
# Clean and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### "Permission denied"
```bash
# Make bin file executable
chmod +x bin/ktk.js

# Verify npm login
npm whoami
```

## 📊 Success Metrics

After publishing, monitor:
- [ ] npm downloads (weekly)
- [ ] GitHub stars
- [ ] Issues/feedback
- [ ] Community engagement

## 🎯 Quick Commands

```bash
# Complete deployment flow
npm install
npm run build
npm publish --dry-run
npm publish
npm install -g ktk-cli
ktk init test-project

# Update and republish
npm version patch
npm publish
git push --tags
```

## 📝 Notes

- **First publish**: Takes ~5 minutes to appear on npm
- **Updates**: Appear immediately
- **Unpublish**: Only within 72 hours of publishing
- **Deprecate**: Use `npm deprecate` for old versions

---

**Ready to deploy?** Follow this checklist step by step! 🚀
