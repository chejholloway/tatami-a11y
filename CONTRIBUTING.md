# Contributing to tatami-a11y

Thanks for your interest in contributing! This guide will help you get started.

---

## Quick Start

```bash
# Clone the repo
git clone https://github.com/chejholloway/tatami-a11y.git
cd tatami-a11y

# Install dependencies
pnpm install

# Run tests
pnpm test                   # Unit tests
pnpm test-storybook:run     # Integration tests
pnpm test:settle            # Can people read the panels once a fade is over?

# Start development
pnpm dev                    # Watch mode
pnpm storybook              # Component explorer
```

---

## Project Structure

```
tatami-a11y/
├── src/
│   ├── shared/            # Primitives (announcer, focus trap, etc.)
│   ├── components/        # 16 accessible components
│   └── adapters/          # Framework adapters (tatami())
├── __tests__/             # 832 unit tests, plus browser/ for the real-browser check
├── stories/               # 16 Storybook integration tests
├── docs/                  # Documentation
└── examples/              # Real-world usage examples
```

---

## Development Workflow

### 1. Pick an Issue

- Browse [Issues](https://github.com/chejholloway/tatami-a11y/issues)
- Look for `good first issue` labels
- Comment on the issue to claim it

### 2. Create a Branch

```bash
git checkout -b feat/your-feature-name
# or
git checkout -b fix/issue-description
```

### 3. Make Changes

**Coding Standards:**
- **No loops ever** — use `.map()`, `.filter()`, `.reduce()`, `.find()`, etc.
- **Modern ES\*** — use optional chaining `?.`, nullish coalescing `??`, destructuring
- **Immutability** — never mutate, return new things
- **TypeScript strict mode** — no `any`, proper types
- **Comments explain WHY** — not what (the code says what)

**Example (follows coder-personality):**
```ts
// NO — loop
const active = [];
for (const user of users) {
  if (user.active) active.push(user);
}

// YES — filter
const active = users.filter(u => u.active);
```

### 4. Test Your Changes

```bash
# Run affected tests
pnpm test src/components/modal.test.ts

# Run all tests
pnpm test

# Type check
pnpm run typecheck

# Lint
pnpm run lint

# Format
pnpm run format
```

**All tests must pass before submitting a PR.**

### 5. Commit Your Changes

We use conventional commits with emojis:

```bash
# Format: emoji type(scope): description
git commit -m "✨ feat(modal): add custom backdrop support"
git commit -m "🐛 fix(dropdown): handle Escape key on nested menus"
git commit -m "📝 docs(readme): update installation instructions"
git commit -m "🧪 test(accordion): add keyboard navigation tests"
```

**Common emojis:**
- ✨ `feat` - New feature
- 🐛 `fix` - Bug fix
- 📝 `docs` - Documentation
- 🧪 `test` - Tests
- ♻️ `refactor` - Code refactoring
- ⚡ `perf` - Performance improvement
- 🎨 `style` - Formatting/styling
- 🔧 `chore` - Tooling/config

### 6. Push and Create PR

```bash
git push origin feat/your-feature-name
```

Then open a Pull Request on GitHub.

---

## Pull Request Guidelines

### PR Title

Use conventional commits format:
```
✨ feat(modal): add custom backdrop support
```

### PR Description

```markdown
## Summary
Brief description of what this PR does.

## Changes
- Added X feature to Modal component
- Updated Y tests
- Fixed Z edge case

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manually tested in Storybook
- [ ] Screen reader tested (if applicable)

## Breaking Changes
None / List any breaking changes
```

### Checklist

Before submitting:
- [ ] Tests pass (`pnpm test && pnpm test-storybook:run && pnpm test:settle`)
- [ ] TypeScript compiles (`pnpm run typecheck`)
- [ ] Linter passes (`pnpm run lint`)
- [ ] Code is formatted (`pnpm run format`)
- [ ] Commit messages follow convention
- [ ] PR description is complete

---

## Component Guidelines

### Adding a New Component

1. **Follow WAI-ARIA patterns** — check [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
2. **Use shared primitives** — reuse `announcer`, `focusTrap`, `focusStack`, etc.
3. **Add `data-tatami-component` attribute** — for core library identification
4. **Implement `destroy()`** — clean up all listeners and state
5. **Write comprehensive tests** — unit tests + Storybook story

**Component template:**
```ts
export class NewComponent {
  private element: HTMLElement;
  private clickHandler = () => this.handleClick();

  constructor(options: NewComponentOptions) {
    this.element = options.element;
    this.init();
  }

  private init(): void {
    this.element.setAttribute('data-tatami-component', 'new-component');
    this.element.setAttribute('role', 'widget');
    this.element.addEventListener('click', this.clickHandler);
  }

  public destroy(): void {
    this.element.removeEventListener('click', this.clickHandler);
    // clean up everything
  }
}
```

### Testing Requirements

**Every component needs:**
- Unit tests in `__tests__/componentName.test.ts`
- Storybook story in `stories/componentName.stories.ts`
- Dedicated `describe('destroy', ...)` test block
- Keyboard navigation tests
- ARIA attribute tests
- Fake timers (`vi.useFakeTimers()`) for anything that waits. The linter rejects a replaced `setTimeout` or `setInterval`

**Example test structure:**
```ts
describe('Modal', () => {
  describe('initialization', () => { ... });
  describe('keyboard navigation', () => { ... });
  describe('ARIA attributes', () => { ... });
  describe('destroy', () => { ... });
});
```

---

## Accessibility Requirements

**Every component must:**
- Follow WAI-ARIA authoring practices
- Pass axe-core automated scans (zero violations)
- Support keyboard navigation
- Announce state changes via `announce()`
- Respect `prefers-reduced-motion`
- Be manually tested with screen readers (NVDA, VoiceOver)

**Screen Reader Testing:**
See `docs/SCREEN_READER_TESTING.md` for the testing protocol.

---

## Documentation

### JSDoc Comments

All public APIs need JSDoc:

```ts
/**
 * Announces a message to screen readers via ARIA live regions.
 *
 * @param message - The message to announce
 * @param options - Configuration options
 * @param options.urgent - Whether this is urgent (assertive region)
 *
 * @example
 * ```typescript
 * announce("Changes saved");
 * announce("Error occurred", { urgent: true });
 * ```
 */
export const announce = (message: string, options: AnnounceOptions = {}): void => {
  // implementation
};
```

### README Updates

If you:
- Add a new component → update Components table
- Add a new primitive → update Primitives table
- Change API → update Quick Start examples

---

## Code Review Process

1. **Automated checks** — CI runs tests, linter, type checker
2. **Maintainer review** — usually within 24-48 hours
3. **Revisions** — address feedback, push updates
4. **Merge** — squash and merge into `main`

**What we look for:**
- Code follows coder-personality style (no loops, modern ES\*, immutable)
- Tests are comprehensive
- Accessibility is verified
- Documentation is clear
- Changes are focused (one concern per PR)

---

## Questions?

- **GitHub Discussions:** Ask questions, share ideas
- **Issues:** Report bugs, request features
- **Discord:** _(coming soon)_

---

## Code of Conduct

Be respectful, inclusive, and collaborative. We're all here to build accessible software together.

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
