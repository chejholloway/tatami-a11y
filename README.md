<table>
  <tr>
    <td width="120">
      <img src="https://raw.githubusercontent.com/chejholloway/tatami-a11y/main/assets/logo.png" alt="tatami-a11y logo — a smiling tatami mat tile" width="100" />
    </td>
    <td>
      <h1>tatami-a11y</h1>
    </td>
  </tr>
</table>

[![CI](https://img.shields.io/github/actions/workflow/status/chejholloway/tatami-a11y/ci.yml)](https://github.com/chejholloway/tatami-a11y/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/tatami-a11y)](https://www.npmjs.com/package/tatami-a11y)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/tatami-a11y)](https://bundlephobia.com/package/tatami-a11y)
[![Tests: 832 passing](https://img.shields.io/badge/tests-832%20passing-brightgreen)](https://github.com/chejholloway/tatami-a11y/actions/workflows/ci.yml)
[![Toolchain: Rust (oxlint/oxfmt)](<https://img.shields.io/badge/toolchain-Rust%20(oxlint%2Foxfmt)-orange>)](https://oxc.rs)

Framework-agnostic, accessibility-first UI primitives and components for vanilla JavaScript and major frameworks. Unstyled by design: you bring the CSS, tatami-a11y brings the semantics, keyboard behavior, focus management, and screen-reader announcements.

**v2.0.5** — 16 components, 6 shared primitives, 832 unit tests, 16 browser-level Storybook integration tests with a11y checks, zero runtime dependencies, all implementing WAI-ARIA authoring practices with automated WCAG 2.2 AA checks.

## Read This README in Your Language

| Language                                      | README                                            |
| --------------------------------------------- | ------------------------------------------------- |
| 🇺🇸 English                                    | [README.md](./README.md)                          |
| 🌐 <span dir="ltr">العربية (Arabic)</span>    | [README_ar.md](./i18n/locales/README_ar.md)       |
| 🇧🇷 Português do Brasil (Brazilian Portuguese) | [README_br-pt.md](./i18n/locales/README_br-pt.md) |
| 🇨🇳 简体中文 (Simplified Chinese)              | [README_cn.md](./i18n/locales/README_cn.md)       |
| 🇩🇪 Deutsch (German)                           | [README_de.md](./i18n/locales/README_de.md)       |
| 🇪🇸 Español (Spanish)                          | [README_es.md](./i18n/locales/README_es.md)       |
| 🇫🇷 Français (French)                          | [README_fr.md](./i18n/locales/README_fr.md)       |
| 🇯🇵 日本語 (Japanese)                          | [README_jp.md](./i18n/locales/README_jp.md)       |
| 🇰🇷 한국어 (Korean)                            | [README_kr.md](./i18n/locales/README_kr.md)       |

### 🙏🏽 Translation Credits

A special thanks to [Mark Mind](https://www.markmind.dev/) for making these translations possible.

## Why tatami-a11y exists

Every accessible interactive component needs the same hard, easy-to-get-wrong infrastructure:

- **Live regions:** announcing to screen readers without stealing focus
- **Focus restoration:** returning focus when transient UI closes, even when the trigger element is gone
- **Focus trapping:** keeping keyboard navigation inside modals and dialogs
- **Reduced motion:** respecting system preferences without manual checks everywhere
- **Roving tabindex:** arrow-key navigation for lists, grids, trees, and tablists
- **HMR-safe singletons:** surviving hot module reloads without duplicating DOM nodes or leaking listeners

Most projects rebuild these from scratch for each component. The tenth reimplementation of "restore focus on close" is exactly where someone forgets the stale-reference case and ships a dropdown that silently strands keyboard focus on `<body>`.

tatami-a11y extracts those shared primitives into one tested foundation, then builds fully accessible components on top of them. A bug fixed in a primitive is fixed for every component that uses it.

![Diagram comparing reimplementing accessibility per component vs. building on shared tested primitives](https://raw.githubusercontent.com/chejholloway/tatami-a11y/main/assets/shared_a11y_primitives_problem.png)

## Why "tatami"?

A tatami is a traditional Japanese floor mat: a standardized, interchangeable module that serves as the foundation for an entire room. You don't notice the tatami, but everything stable is built on top of it. Same idea here — these primitives are the foundation, the components are the room you actually live in.

## Framework support

| Environment     | Recommended integration                                 |
| --------------- | ------------------------------------------------------- |
| Vanilla JS      | `new Component(...)` or static APIs like `Toast.show()` |
| React / Next.js | `tatami()` inside `useEffect`                           |
| Vue / Nuxt      | `tatami()` inside `onMounted` / `onUnmounted`           |
| Svelte          | `tatami()` through a `use:action`                       |
| Astro           | Framework islands, demonstrated in `astro-demo/`        |
| Angular         | `tatami()` inside `ngAfterViewInit` / `ngOnDestroy`     |

`tatami()` is the common lifecycle adapter for framework integrations: call it when the DOM is ready, call `ctrl.destroy()` during cleanup, and it forwards the component's public methods for you.

```ts
import { tatami } from "tatami-a11y/adapters/tatami.js";
import { Dropdown } from "tatami-a11y";

// React
useEffect(() => {
  const ctrl = tatami(Dropdown, { trigger: triggerRef.current, menu: menuRef.current });
  return () => ctrl.destroy();
}, []);

// Vue / Nuxt
onMounted(() => {
  ctrl = tatami(Dropdown, { trigger: triggerRef.value, menu: menuRef.value });
});
onUnmounted(() => ctrl?.destroy());

// Svelte
export function dropdown(node, { menu }) {
  const ctrl = tatami(Dropdown, { trigger: node, menu });
  return { destroy: () => ctrl.destroy() };
}
```

### Angular

Angular apps can use the same `tatami()` lifecycle adapter inside `ngAfterViewInit` and `ngOnDestroy`. That keeps the integration explicit, works with Angular's change detection, and avoids depending on DOM timing during template rendering.

```ts
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from "@angular/core";
import { tatami } from "tatami-a11y/adapters/tatami.js";
import { Dropdown } from "tatami-a11y";

@Component({
  selector: "app-menu",
  template: `
    <button #trigger>Menu</button>
    <div #menu>
      <div role="menuitem">Item 1</div>
      <div role="menuitem">Item 2</div>
    </div>
  `,
})
export class MenuComponent implements AfterViewInit, OnDestroy {
  @ViewChild("trigger") private trigger?: ElementRef<HTMLElement>;
  @ViewChild("menu") private menu?: ElementRef<HTMLElement>;
  private dropdown?: ReturnType<typeof tatami>;

  ngAfterViewInit() {
    if (!this.trigger || !this.menu) return;
    this.dropdown = tatami(Dropdown, {
      trigger: this.trigger.nativeElement,
      menu: this.menu.nativeElement,
    });
  }

  ngOnDestroy() {
    this.dropdown?.destroy();
  }
}
```

### Toast setup

Call `Toast.configure()` once in the browser when your app starts, even if you don't need to change any options:

```ts
import { Toast } from "tatami-a11y";

Toast.configure({ position: "bottom-right" });
```

This adds the empty live regions to the page ahead of time. Screen readers tend to miss content that shows up at the same moment as its region, so without this the first toast may not be announced.

For Angular-specific convenience helpers (`TatamiService`, standalone directives, and signal-friendly patterns), see [`docs/ANGULAR_ADAPTER.md`](./docs/ANGULAR_ADAPTER.md).

### Interop coverage

- **React, Vue, Svelte:** automated Playwright checks cover Toast and Dropdown, including forced host-framework re-renders.
- **Next.js, Nuxt:** runnable interop apps live in `framework-interop-check/` for App Router and Nuxt 3 patterns.
- **Astro:** `astro-demo/` mounts React, Vue, Svelte, and plain-JS islands on one page and verifies shared-primitive coordination.
- **Angular:** supported through the `tatami()` lifecycle adapter; additional Angular helpers are documented separately.

## Why tatami-a11y?

|                          | tatami-a11y 2.0.5  | Radix UI 1.10.1 | Headless UI 2.2.10    | React Aria Components 1.23.0 |
| ------------------------ | ------------------ | --------------- | --------------------- | ---------------------------- |
| **Framework**            | Any                | React           | React, Vue            | React                        |
| **One dialog**           | 3.5 KB             | 20.3 KB         | 16.3 KB               | 22.8 KB                      |
| **Everything**           | 15.2 KB            | 95.6 KB         | 72.7 KB               | 283.8 KB                     |
| **Runtime dependencies** | 0                  | 69              | 21                    | 12                           |
| **Low-level primitives** | Yes, same package  | Separate packages | Focus trap          | Yes, `react-aria` hooks      |

Measured with esbuild: minified and gzipped, with React left out. tatami-a11y was measured on 2026-12-31, the others on 2026-12-28. Headless UI is its React version. Dependencies include indirect ones and exclude peer dependencies. Each library covers a different set of components, so "One dialog" is the fairer size comparison.

**Choose tatami-a11y if:**

- You want framework-agnostic components (vanilla JS, React, Vue, Svelte, Angular, Next.js, Nuxt, Astro)
- You want the primitives without React (`announce`, focus trap, focus stack, roving tabindex)
- You care about bundle size and zero runtime dependencies
- You are building without React

**Choose Radix UI, Headless UI, or React Aria if:**

- You are React-only and want the largest production track record
- You need a bigger component catalog (Radix UI and React Aria)
- You need built-in localization, which React Aria has and tatami-a11y does not
- You want a React-first API with extensive ecosystem examples

## Quick Start

```bash
npm install tatami-a11y@^2.0.0
# or
pnpm add tatami-a11y@^2.0.0
# or
yarn add tatami-a11y@^2.0.0
```

```js
import { announce, pushFocusStack, popFocusStack, Dropdown } from "tatami-a11y";

// Screen reader announcements: polite by default, assertive when urgent
announce("Changes saved");
announce("Error: something went wrong", { urgent: true });

// Focus restoration for transient UI (modals, dropdowns, dialogs)
pushFocusStack(triggerElement);
// ... open your modal/dropdown ...
popFocusStack(); // focus returns to triggerElement, or the nearest valid fallback

// Accessible dropdown
const dropdown = new Dropdown({
  trigger: document.getElementById("dropdown-trigger"),
  menu: document.getElementById("dropdown-menu"),
});
```

## What's Included

### Adapters

| Adapter         | Description                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `tatami()`      | Framework-agnostic lifecycle utility. Instantiates any component, forwards public methods, and returns an idempotent `destroy()`. |
| Angular helpers | `TatamiService` and standalone directives for common components; see [`docs/ANGULAR_ADAPTER.md`](./docs/ANGULAR_ADAPTER.md).      |

### Shared Primitives

| Primitive                                          | Description                                                                                                                       |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `announce()`                                       | Screen reader announcements via ARIA live regions. Supports polite/assertive routing, deduplication, and `aria-atomic` semantics. |
| `checkReducedMotion()` / `onReducedMotionChange()` | System-level reduced-motion detection with change listeners.                                                                      |
| `pushFocusStack()` / `popFocusStack()`             | Focus restoration with stale-reference fallback chain.                                                                            |
| `activateFocusTrap()` / `deactivateFocusTrap()`    | Modal focus trapping with boundary detection and Tab cycling.                                                                     |
| `createRovingTabindex()`                           | Arrow-key navigation for lists, grids, trees, and tablists.                                                                       |
| `createSingleton()` / `registerCleanup()`          | HMR-safe singleton factory for shared DOM/resources.                                                                              |

### Components

| Component          | ARIA pattern                                | Key features                                                                          |
| ------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------- |
| Accordion          | `aria-expanded` / `aria-controls`           | Arrow-key navigation, Home/End, live-region announcements                             |
| Carousel           | `region` / `group` / `aria-roledescription` | Auto-play, reduced-motion respect, slide announcements                                |
| Combobox           | combobox + listbox                          | Type-to-filter, dynamic option updates, arrow-key navigation, `aria-activedescendant` |
| CommandPalette     | combobox + dialog-modal                     | Ctrl+K global hotkey, grouping, focus trap, live-region count                         |
| DatePicker         | dialog + grid                               | Full keyboard navigation, focus trap, month navigation                                |
| Dialog             | non-modal dialog                            | Focus management without trapping, Escape dismiss                                     |
| Disclosure         | `aria-expanded` / `aria-controls`           | Simple show/hide with proper semantics                                                |
| Dropdown           | menu + menuitem                             | Focus trap, arrow-key navigation, Escape/click-outside close                          |
| MenuButton         | `aria-haspopup="menu"`                      | Menu-button pattern, focus management                                                 |
| Modal              | dialog-modal                                | Focus trap, backdrop, Escape close, focus restoration                                 |
| MultiselectListbox | listbox (multi-select)                      | Shift+Click range, Ctrl+Click toggle, typeahead                                       |
| ReorderableList    | list + drag/drop                            | Ctrl+Arrow reorder, drag-and-drop, live announcements                                 |
| Tabs               | tablist + tab + tabpanel                    | Arrow-key navigation, Home/End, tabpanel visibility                                   |
| Toast              | live region + `role="alert"`                | Auto-dismiss, Alt+T shortcut, stack management                                        |
| Tooltip            | `aria-describedby`                          | Hover/focus trigger, Escape dismiss, reduced-motion respect                           |
| TreeView           | tree + treeitem                             | Expand/collapse, arrow-key navigation, typeahead, single/multi-select                 |

## Examples

- [`examples/todomvc`](./examples/todomvc) — Vanilla JS TodoMVC with LocalStorage, toasts, and announcements
- [`examples/ecommerce`](./examples/ecommerce) — React book store with cart modal and checkout flow
- [`examples/dashboard`](./examples/dashboard) — Vue admin dashboard with filtering, command palette, and toasts
- [`framework-interop-check`](./framework-interop-check) — React, Vue, Svelte, Next.js, and Nuxt interop apps
- [`astro-demo`](./astro-demo) — React, Vue, Svelte, and plain-JS islands on one Astro page
- [`.codesandbox/templates`](./.codesandbox/templates) — browser-ready Modal and Dropdown playgrounds

Run an example locally:

```bash
cd examples/todomvc
pnpm install
pnpm dev
```

## Deployed Sites

- **Storybook:** [tatami-a11y-storybook.surge.sh](https://tatami-a11y-storybook.surge.sh) — interactive component examples with the a11y addon
- **Documentation:** [tatami-a11y-docs.surge.sh](https://tatami-a11y-docs.surge.sh) — API docs generated by TypeDoc
- **Demo:** [tatami-a11y-demo.surge.sh](https://tatami-a11y-demo.surge.sh) — live demo with all components
- **Astro Islands Demo:** [tatami-a11y-astro.surge.sh](https://tatami-a11y-astro.surge.sh) — four framework islands on one page

## Performance

| Metric                                  | Min + gzip  |
| --------------------------------------- | ----------- |
| **Full package** (all 16 components)    | 15.2 KB     |
| **Single component** (e.g., Modal only) | 3.5 KB      |
| **Tree-shaking savings**                | 77%         |

Measured with esbuild on 2.0.5, minified and gzipped. Tree-shaking works out of the box — import just what you need.

## Compliance

- **832 unit tests** across 28 test files (jsdom via Vitest), all passing
- **16 Storybook integration tests**, each component rendered in a real Playwright browser
- **Built-in a11y checks:** every Storybook story is audited with axe-core via `@storybook/addon-a11y`
- **WCAG 2.2 AA:** zero violations and zero incompletes detected by automated axe-core scanning across Storybook stories
- **WAI-ARIA:** every component follows the relevant APG authoring practice
- **Reduced motion:** animations respect `prefers-reduced-motion`
- **Keyboard navigation:** interactive elements are keyboard operable
- **Screen reader:** state changes are announced via live regions
- **Dynamic content:** `Combobox` observes listbox mutations so asynchronously rendered options stay in sync

Automated scanning covers a meaningful subset of WCAG criteria, not the full spec. Manual screen-reader testing remains the next validation layer.

## Development

```bash
pnpm install
pnpm run build              # Build to dist/ (ESM + CJS + type declarations)
pnpm run dev                # Watch mode
pnpm run test               # Run 832 unit tests (vitest, jsdom)
pnpm run test-storybook:run # Run 16 browser-level integration tests (vitest + Playwright)
pnpm run test:settle        # Check panel text stays readable after fades (real Chromium, with and without reduced motion)
pnpm run storybook          # Interactive component explorer on port 6006
pnpm run lint               # Rust-based linter (oxlint)
pnpm run format             # Rust-based formatter (oxfmt)
pnpm run doc                # Build API documentation
```

`pnpm` is the canonical local package-manager workflow because the repo ships `pnpm-lock.yaml`. The release and benchmark CI jobs use Bun.

### Dev Toolchain

| Tool             | Stack                          | Speed gain                   |
| ---------------- | ------------------------------ | ---------------------------- |
| **Oxlint**       | Rust-based linter              | 50–100× faster than ESLint   |
| **Oxfmt**        | Rust-based formatter           | ~35× faster than Prettier    |
| **Vitest 4**     | Unit + Storybook runner        | Browser mode with Playwright |
| **Storybook 10** | Component testing + a11y addon | Integrated with Vitest       |
| **Playwright**   | Browser automation             | Production-grade             |
| **Rolldown**     | Optional bundler               | Native Rust performance      |

Total: **848 automated tests** (832 unit + 16 Storybook).

## Deployment

```bash
pnpm run deploy:storybook   # Build and deploy Storybook to Surge
pnpm run deploy:docs        # Build and deploy API docs to Surge
pnpm run deploy:astro       # Build and deploy the astro-demo/ multi-framework demo to Surge
```

Deploying requires your own [Surge](https://surge.sh) account and a `.env` file. Copy `.env.example` and fill in your own subdomains; the deploy scripts throw a clear error rather than silently falling back to a real subdomain.

## Browser Support

Targets modern browsers (ES2020): Chrome 80+, Firefox 80+, Safari 14.1+, Edge 80+. Requires DOM APIs.

**Safe to import in SSR contexts.** DOM access lives inside functions/methods, not module scope, so importing the package does not touch `document`, `window`, or `navigator` at import time. Instantiate components only in browser lifecycles:

- React / Next.js: `useEffect` in a Client Component
- Vue / Nuxt: `onMounted`, guarded with `import.meta.client` for universal rendering
- Svelte: `use:action`
- Angular: `ngAfterViewInit`
- Vanilla JS: after DOM ready

Verify SSR-safe imports locally after `pnpm run build`:

```bash
node -e "require('./dist/index.js')"
node -e "require('./dist/adapters/tatami.js')"
node --input-type=module -e "import('./dist/index.mjs')"
node --input-type=module -e "import('./dist/adapters/tatami.mjs')"
```

## License

MIT — see [LICENSE](./LICENSE).
