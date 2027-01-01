---
sidebar_position: 1
---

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

Framework-agnostic, accessibility-first UI primitives and components for vanilla JavaScript and major frameworks. Unstyled by design: you bring the CSS, tatami-a11y brings the semantics, keyboard behavior, focus management, and screen-reader announcements.

**v2.0.5** — 16 components, 6 shared primitives, 832 unit tests, 16 browser-level Storybook integration tests with a11y checks, zero runtime dependencies.

## Install

```bash
npm install tatami-a11y@^2.0.0
# or
pnpm add tatami-a11y@^2.0.0
```

## Quick Start

```js
import { announce, Dropdown } from "tatami-a11y";

announce("Changes saved");

const dropdown = new Dropdown({
  trigger: document.getElementById("dropdown-trigger"),
  menu: document.getElementById("dropdown-menu"),
});
```

For framework integrations, use the `tatami()` lifecycle adapter:

```ts
import { tatami } from "tatami-a11y/adapters/tatami.js";
import { Modal } from "tatami-a11y";

const ctrl = tatami(Modal, { trigger, modal });
// call ctrl.destroy() during framework cleanup
```

## Framework Support

- **Vanilla JS** — direct component imports
- **React / Next.js** — `tatami()` in `useEffect`
- **Vue / Nuxt** — `tatami()` in `onMounted` / `onUnmounted`
- **Svelte** — `tatami()` through a `use:action`
- **Astro** — islands demo in `astro-demo/`
- **Angular** — `tatami()` in `ngAfterViewInit` / `ngOnDestroy`; see [Angular Adapter](./ANGULAR_ADAPTER.md)

## Components

- **Accordion** - Expandable sections with keyboard support
- **Carousel** - Slide carousel with auto-play and announcements
- **Combobox** - Type-to-filter autocomplete with dynamic option support
- **CommandPalette** - Ctrl+K command palette with grouping
- **DatePicker** - Full WAI-ARIA date picker
- **Dialog** - Non-modal floating panel
- **Disclosure** - Show/hide toggle
- **Dropdown** - Menu with keyboard navigation and focus management
- **MenuButton** - Menu button with `aria-haspopup`
- **Modal** - Modal dialog with focus trap and focus restoration
- **MultiselectListbox** - Multi-select listbox
- **ReorderableList** - Keyboard- and drag-reorderable list
- **Tabs** - Tabs with arrow-key navigation
- **Toast** - Notification toasts with variants
- **Tooltip** - Hover and focus tooltips
- **TreeView** - Hierarchical tree with expand/collapse

## Shared Primitives

- `announce()` - ARIA live-region announcements
- `checkReducedMotion()` / `onReducedMotionChange()` - Reduced-motion detection
- `pushFocusStack()` / `popFocusStack()` - Focus restoration
- `activateFocusTrap()` / `deactivateFocusTrap()` - Focus trapping
- `createRovingTabindex()` - Roving tabindex controller
- `createSingleton()` / `registerCleanup()` - HMR-safe singletons

## Examples

- `examples/todomvc` — Vanilla JS TodoMVC
- `examples/ecommerce` — React book store
- `examples/dashboard` — Vue admin dashboard
- `framework-interop-check` — React, Vue, Svelte, Next.js, Nuxt apps
- `astro-demo` — multi-framework Astro islands
- `.codesandbox/templates` — live Modal and Dropdown playgrounds

## Development

```bash
pnpm install
pnpm run build
pnpm run test
pnpm run test-storybook:run
pnpm run doc
```

## License

MIT
