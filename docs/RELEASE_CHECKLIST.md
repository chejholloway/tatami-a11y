# Release Checklist

Pre-release validation for tatami-a11y v2.0 and beyond.

---

## Pre-Release Validation

### 1. Code Quality ✅

- [ ] All tests pass (`pnpm test`)
  - Target: 832 unit tests, 0 failures
- [ ] Integration tests pass (`pnpm test-storybook:run`)
  - Target: 16 Storybook tests, 0 failures
- [ ] TypeScript compiles (`pnpm run typecheck`)
  - Target: 0 errors
- [ ] Linter passes (`pnpm run lint`)
  - Target: 0 errors, 0 warnings
- [ ] Code is formatted (`pnpm run format`)
  - Target: No changes after format

---

### 2. Performance ⚡

- [ ] Run benchmarks (`pnpm run bench`)
  - Bundle size < 25KB (all components, gzip)
  - Single component < 5KB (gzip)
  - Component mount time < 2ms (warm)
- [ ] Verify tree-shaking works
  - Import single component → ~3.5 KB
  - Import all 16 components → ~15.2 KB
- [ ] No performance regressions vs previous version

---

### 3. Accessibility ♿

**Critical (Must Complete Before v2.0):**

- [ ] All 16 components tested with NVDA (Windows)
- [ ] All 16 components tested with VoiceOver (Mac)
- [ ] Screen reader test results documented in `docs/SCREEN_READER_TESTING.md`
- [ ] All critical issues fixed (❌ → ✅)

**Recommended:**

- [ ] 5 priority components tested with JAWS
- [ ] 5 priority components tested on mobile (iOS VoiceOver, Android TalkBack)
- [ ] Expert review from accessibility professional
- [ ] No WCAG 2.2 AA violations (axe-core scan)

---

### 4. Browser Compatibility 🌐

**Desktop:**
- [ ] Chrome 120+ (latest)
- [ ] Firefox 115+ (latest)
- [ ] Safari 17+ (macOS)
- [ ] Edge 120+ (latest)

**Mobile:**
- [ ] Safari iOS 17+
- [ ] Chrome Android 120+

**All tests:**
- [ ] Keyboard navigation works
- [ ] Focus management works
- [ ] ARIA attributes correct
- [ ] No console errors

---

### 5. Documentation 📝

- [ ] README.md is up to date
  - Test counts accurate (762 unit, 16 integration, 778 total)
  - Version number updated
  - Bundle sizes current
  - All links work
- [ ] CHANGELOG.md updated with new version
  - Breaking changes documented
  - New features listed
  - Bug fixes listed
  - Migration notes (if needed)
- [ ] API docs regenerated (`pnpm run doc`)
- [ ] All example code tested
- [ ] Migration guide reviewed (`docs/MIGRATION.md`)
- [ ] Best practices guide reviewed (`docs/BEST_PRACTICES.md`)

---

### 6. Examples & Demos 🎯

- [ ] All examples work:
  - [ ] Storybook deploys successfully
  - [ ] Demo site deploys successfully
  - [ ] Astro islands demo works
  - [ ] API docs deploy successfully
- [ ] TodoMVC example built (if applicable)
- [ ] E-commerce example built (if applicable)
- [ ] Dashboard example built (if applicable)
- [ ] All live links in README work

---

### 7. Package Build 📦

- [ ] Package builds successfully (`pnpm run build`)
- [ ] All exports work:
  - [ ] `import { Modal } from 'tatami-a11y'`
  - [ ] `import { tatami } from 'tatami-a11y/adapters/tatami.js'`
- [ ] CJS build works (`require('tatami-a11y')`)
- [ ] ESM build works (`import 'tatami-a11y'`)
- [ ] Type declarations generated (`.d.ts` files)
- [ ] SSR-safe (no errors importing in Node)
  - [ ] `node -e "require('./dist/index.js')"`
  - [ ] `node --input-type=module -e "import('./dist/index.mjs')"`
- [ ] `package.json` metadata correct:
  - [ ] Version number
  - [ ] Repository URL
  - [ ] Homepage URL
  - [ ] Keywords
  - [ ] Files array includes all needed files

---

### 8. Git & GitHub 🐙

- [ ] All commits follow conventional format
- [ ] No WIP or TODO commits on main
- [ ] Version tag created (`git tag v2.0.0`)
- [ ] GitHub release drafted
  - [ ] Release notes written
  - [ ] Changelog copy-pasted
  - [ ] Breaking changes highlighted
- [ ] All GitHub issues closed or moved to next milestone
- [ ] GitHub Discussions enabled
- [ ] Issue templates working
- [ ] PR template working

---

### 9. npm Publishing 📤

**Before Publishing:**

- [ ] Logged into npm (`npm whoami`)
- [ ] 2FA enabled on npm account
- [ ] Package name available/owned
- [ ] Version number incremented in `package.json`
- [ ] `prepublishOnly` script passes (runs tests + build)

**Publishing:**

```bash
# Dry run first
npm publish --dry-run

# Check output for unexpected files
# If all good, publish
npm publish

# Or for beta
npm publish --tag beta
```

**After Publishing:**

- [ ] Package appears on npm
- [ ] Installation works (`npm install tatami-a11y`)
- [ ] `npm info tatami-a11y` shows correct version
- [ ] GitHub release published
- [ ] Git tag pushed (`git push origin v2.0.0`)

---

### 10. Community & Marketing 📣

**Announcements:**

- [ ] GitHub release published
- [ ] Twitter/X post with demo GIF
- [ ] LinkedIn post
- [ ] Dev.to article
- [ ] Reddit posts:
  - [ ] r/webdev
  - [ ] r/javascript
  - [ ] r/accessibility
- [ ] Hacker News (Show HN)
- [ ] JavaScript Weekly submission
- [ ] React Newsletter submission (if relevant)

**Update Sites:**

- [ ] npm package page (auto-updates from README)
- [ ] GitHub README
- [ ] Storybook redeployed
- [ ] Docs site redeployed
- [ ] Demo site redeployed

---

### 11. Post-Release Validation ✅

**Immediately After Release:**

- [ ] Install from npm works (`npm install tatami-a11y@latest`)
- [ ] Imports work in fresh project
- [ ] No breaking changes (unless intentional and documented)
- [ ] GitHub release links to correct tag
- [ ] npm version matches GitHub release

**Within 24 Hours:**

- [ ] Monitor GitHub issues for bug reports
- [ ] Monitor npm downloads
- [ ] Check for any critical bugs
- [ ] Respond to community questions

**Within 1 Week:**

- [ ] Review community feedback
- [ ] Plan next patch/minor release if needed
- [ ] Update roadmap based on feedback

---

## v2.0 Specific Checklist

**Additional Requirements for v2.0:**

- [ ] Screen reader testing complete (all 16 components)
- [ ] Expert review obtained
- [ ] 3+ production usage examples
- [ ] Performance benchmarks vs competitors documented
- [ ] Migration guide from v1.x (if breaking changes)
- [ ] "Production-ready" claim verified:
  - [ ] Real-world validation ✅
  - [ ] Screen reader tested ✅
  - [ ] Performance benchmarked ✅
  - [ ] Expert endorsed ✅

**Breaking Changes (If Any):**

- [ ] All breaking changes documented
- [ ] Migration path provided for each
- [ ] Deprecation warnings added (if applicable)
- [ ] Major version bump justified

---

## Emergency Rollback Plan

**If critical bug found after release:**

1. Immediately publish patch with fix (`v2.0.1`)
2. Deprecate broken version on npm (`npm deprecate tatami-a11y@2.0.0`)
3. Post notice on GitHub release
4. Update README with known issues
5. Notify users who reported the bug

**How to deprecate:**

```bash
npm deprecate tatami-a11y@2.0.0 "Critical bug, use v2.0.1 instead"
```

---

## Version Number Guide

**Semantic Versioning:**

- **Major (2.0.0):** Breaking changes, API changes
- **Minor (2.1.0):** New features, backward compatible
- **Patch (2.0.1):** Bug fixes, no new features

**When to Bump:**

- Breaking change → Major
- New component → Minor
- Bug fix → Patch
- Documentation only → Patch (or no bump)

---

## Final Sign-Off

**Before publishing v2.0:**

- [ ] Project maintainer reviewed all checklist items
- [ ] All "Critical" items completed
- [ ] All tests passing on CI
- [ ] No known critical bugs
- [ ] Community notified of upcoming release
- [ ] Ready to support users post-release

**Maintainer Signature:**

Date: ___________  
Version: ___________  
Ready for release: ☐ Yes ☐ No (see notes)

**Notes:**

---

**Use this checklist for every release to ensure quality and consistency.**
