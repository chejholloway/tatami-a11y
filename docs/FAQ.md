# Frequently Asked Questions

Common questions about tatami-a11y.

---

## Table of Contents

- [General](#general)
- [Installation](#installation)
- [Framework Integration](#framework-integration)
- [Components](#components)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Troubleshooting](#troubleshooting)

---

## General

### What is tatami-a11y?

tatami-a11y is a framework-agnostic accessibility library with 16 WAI-ARIA compliant components and 6 shared primitives. It works with vanilla JavaScript, React, Vue, Svelte, Angular, Next.js, Nuxt, Astro, or any framework that can call lifecycle hooks.

### Why "tatami"?

A tatami is a traditional Japanese floor mat—a standardized, interchangeable module that serves as the foundation. These primitives are your foundation; components are what you build on top.

### How is this different from Radix UI / Headless UI / React Aria?

| Feature | tatami-a11y | Others |
|---------|-------------|--------|
| **Framework** | Any (vanilla JS, React, Vue, Svelte, Angular, Next.js, Nuxt, Astro) | React only (or React + Vue for Headless UI) |
| **Bundle Size** | 15.2 KB (all components) | 73 to 284 KB (all components) |
| **Dependencies** | 0 | 12 to 69 |
| **Primitives** | Included in the same package | Varies: separate packages, hooks, or a focus trap only |

The [README](../README.md#why-tatami-a11y) says how these were measured.

**Choose tatami-a11y if:** You want framework-agnostic components, need primitives separately, or care about bundle size.

**Choose others if:** You're React-only and want battle-tested production usage with large communities.

### Is tatami-a11y production-ready?

Yes! It has:
- 832 unit tests and 16 Storybook browser tests (all passing)
- Zero WCAG 2.2 AA violations (automated scans)
- Comprehensive documentation

**Post-v2.0 validation:** Manual screen reader testing and expert accessibility review continue iteratively.

---

## Installation

### How do I install tatami-a11y?

```bash
npm install tatami-a11y@^2.0.0
# or
pnpm add tatami-a11y@^2.0.0
# or
yarn add tatami-a11y@^2.0.0
```

### What are the browser requirements?

- Chrome 80+
- Firefox 80+
- Safari 14.1+
- Edge 80+

Requires ES2020 support. No polyfills needed for modern browsers.

### Can I use this with TypeScript?

Yes! tatami-a11y is written in TypeScript. All types are included automatically.

```typescript
import { Modal } from 'tatami-a11y';

const modal = new Modal({ trigger, modal }); // fully typed
```

### Do I need to import CSS?

No. tatami-a11y has **zero styles**. You bring your own CSS/TailwindCSS/styled-components.

The library only handles:
- ARIA attributes
- Focus management
- Keyboard navigation
- Screen reader announcements

---

## Framework Integration

### Can I use this with React?

Yes! Use the `tatami()` adapter:

```tsx
import { useEffect, useRef } from 'react';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal } from 'tatami-a11y';

function MyModal() {
  const triggerRef = useRef(null);
  const modalRef = useRef(null);
  
  useEffect(() => {
    const ctrl = tatami(Modal, {
      trigger: triggerRef.current,
      modal: modalRef.current,
    });
    
    return () => ctrl.destroy();
  }, []);
  
  return (
    <>
      <button ref={triggerRef}>Open</button>
      <div ref={modalRef}>Modal content</div>
    </>
  );
}
```

### Can I use this with Vue?

Yes!

```vue
<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal } from 'tatami-a11y';

const triggerRef = ref(null);
const modalRef = ref(null);
let ctrl;

onMounted(() => {
  ctrl = tatami(Modal, {
    trigger: triggerRef.value,
    modal: modalRef.value,
  });
});

onUnmounted(() => ctrl?.destroy());
</script>

<template>
  <button ref="triggerRef">Open</button>
  <div ref="modalRef">Modal content</div>
</template>
```

### Can I use this with Svelte?

Yes! Use Svelte actions:

```svelte
<script>
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal } from 'tatami-a11y';

let modalEl;

function modal(trigger, { modalElement }) {
  const ctrl = tatami(Modal, {
    trigger,
    modal: modalElement,
  });
  
  return {
    destroy: () => ctrl.destroy()
  };
}
</script>

<button use:modal={{ modalElement: modalEl }}>Open</button>
<div bind:this={modalEl}>Modal content</div>
```

### Can I use this with Next.js?

Yes! Use `'use client'` directive:

```tsx
'use client';

import { useEffect, useRef } from 'react';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal } from 'tatami-a11y';

export function ClientModal() {
  // same as React example above
}
```

**Why `'use client'`?** tatami-a11y needs DOM access, incompatible with Server Components.

### Can I use this with Nuxt?

Yes. Use the same `tatami()` lifecycle pattern as Vue, and guard SSR paths with `import.meta.client`:

```ts
let ctrl;

onMounted(() => {
  if (import.meta.client) {
    ctrl = tatami(Modal, {
      trigger: triggerRef.value,
      modal: modalRef.value,
    });
  }
});

onUnmounted(() => ctrl?.destroy());
```

### Can I use this with Angular?

Yes. Instantiate components with `tatami()` after the view initializes, then destroy them with the component:

```ts
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal } from 'tatami-a11y';

@Component({ /* template with #trigger and #modal refs */ })
export class MyModal implements AfterViewInit, OnDestroy {
  @ViewChild('trigger') private trigger?: ElementRef<HTMLElement>;
  @ViewChild('modal') private modal?: ElementRef<HTMLElement>;
  private ctrl?: ReturnType<typeof tatami>;

  ngAfterViewInit() {
    if (this.trigger && this.modal) {
      this.ctrl = tatami(Modal, {
        trigger: this.trigger.nativeElement,
        modal: this.modal.nativeElement,
      });
    }
  }

  ngOnDestroy() {
    this.ctrl?.destroy();
  }
}
```

See [`docs/ANGULAR_ADAPTER.md`](./ANGULAR_ADAPTER.md) for Angular service and directive helpers.

### Can I use this with vanilla JavaScript?

Yes! No adapter needed:

```js
import { Modal } from 'tatami-a11y';

const modal = new Modal({
  trigger: document.getElementById('trigger'),
  modal: document.getElementById('modal'),
});

modal.open();
```

---

## Components

### Which components are included?

16 components:
- Accordion, Carousel, Combobox, CommandPalette
- DatePicker, Dialog, Disclosure, Dropdown
- MenuButton, Modal, MultiselectListbox, ReorderableList
- Tabs, Toast, Tooltip, TreeView

See [README](../README.md#components) for full details.

### Can I use just one component?

Yes! Tree-shaking works automatically:

```js
import { Modal } from 'tatami-a11y'; // only Modal code is bundled
```

Bundle size: about 3.5 KB gzipped (Modal only) vs 15.2 KB (all 16).

### How do I know which ARIA attributes are added?

Every component adds a `data-tatami-component` attribute:

```html
<div data-tatami-component="modal" role="dialog" aria-modal="true">
  ...
</div>
```

Inspect with browser DevTools to see all ARIA attributes.

### Can I customize the components?

Yes, but tatami-a11y is **unstyled**—you provide all CSS.

**Styling:**
```css
[data-tatami-component="modal"] {
  background: white;
  border-radius: 8px;
  padding: 2rem;
}

[data-tatami-component="modal"][aria-hidden="true"] {
  display: none;
}
```

**Behavior:** Use callbacks:

```js
const modal = new Modal({
  trigger,
  modal,
  onOpen: () => console.log('opened'),
  onClose: () => console.log('closed'),
});
```

---

## Accessibility

### Is this WCAG compliant?

Yes! All components:
- Follow WAI-ARIA authoring practices
- Pass automated axe-core scans (zero violations)
- Implement keyboard navigation
- Support screen readers
- Respect `prefers-reduced-motion`

**Manual screen reader testing:** Continues iteratively after v2.0.

### How do I test with a screen reader?

See [`docs/SCREEN_READER_TESTING.md`](./SCREEN_READER_TESTING.md) for full protocol.

**Quick test:**
1. Enable NVDA (Windows) or VoiceOver (Mac)
2. Navigate with Tab key only
3. Verify announcements are correct
4. Test keyboard shortcuts (Escape, Enter, Arrows)

### What if I find an accessibility bug?

[Open an accessibility issue](https://github.com/chejholloway/tatami-a11y/issues/new?template=accessibility_issue.yml) with:
- Component affected
- Screen reader used
- Steps to reproduce
- Expected vs actual behavior

We prioritize accessibility bugs.

---

## Performance

### What's the bundle size?

- **Full package (all 16 components):** 15.2 KB, minified and gzipped
- **Single component (e.g., Modal):** 3.5 KB, minified and gzipped
- **Tree-shaking savings:** 77%

### Does this impact page load time?

Very little. All 16 components are 15.2 KB gzipped, there are no runtime dependencies, and your bundler leaves out the ones you don't import.

### Can I code-split components?

Yes, with dynamic imports:

```js
// Load Modal only when needed
const loadModal = async () => {
  const { Modal } = await import('tatami-a11y');
  return new Modal({ trigger, modal });
};

button.addEventListener('click', async () => {
  const modal = await loadModal();
  modal.open();
});
```

---

## Troubleshooting

### "Cannot read property 'addEventListener' of null"

**Cause:** Trying to initialize before DOM elements exist.

**Fix:** Ensure elements are in the DOM first:

```js
// React - use useEffect
useEffect(() => {
  const ctrl = tatami(Modal, {
    trigger: triggerRef.current, // null before mount
    modal: modalRef.current,
  });
  return () => ctrl.destroy();
}, []); // runs after mount

// Vue - use onMounted
onMounted(() => {
  const ctrl = tatami(Modal, {
    trigger: triggerRef.value,
    modal: modalRef.value,
  });
});
```

### "Module not found: Can't resolve 'tatami-a11y/adapters/tatami.js'"

**Cause:** Incorrect import path.

**Fix:** Use the exact subpath from `package.json`:

```js
// ✅ Correct
import { tatami } from 'tatami-a11y/adapters/tatami.js';

// ❌ Wrong
import { tatami } from 'tatami-a11y/adapters/tatami';
import { tatami } from 'tatami-a11y/tatami';
```

### Modal won't close / Focus is stuck

**Cause:** `destroy()` not called, or multiple instances attached.

**Fix:**

```js
// Always cleanup
const modal = new Modal({ trigger, modal });
// ... later
modal.destroy(); // removes all listeners

// Don't create duplicates
// ❌ Wrong - creates new instance every click
button.addEventListener('click', () => {
  new Modal({ trigger, modal }).open();
});

// ✅ Right - create once, reuse
const modal = new Modal({ trigger, modal });
button.addEventListener('click', () => modal.open());
```

### TypeScript errors with refs

**Cause:** Refs can be `null` before mount.

**Fix:** Use non-null assertion or optional chaining:

```ts
// Option 1: Non-null assertion (if you're sure it's mounted)
const ctrl = tatami(Modal, {
  trigger: triggerRef.current!,
  modal: modalRef.current!,
});

// Option 2: Guard check
if (triggerRef.current && modalRef.current) {
  const ctrl = tatami(Modal, {
    trigger: triggerRef.current,
    modal: modalRef.current,
  });
}
```

### More issues?

See [`docs/TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) for comprehensive debugging guide.

---

## Still have questions?

- **GitHub Discussions:** [Ask a question](https://github.com/chejholloway/tatami-a11y/discussions/new?category=q-a)
- **GitHub Issues:** [Report a bug](https://github.com/chejholloway/tatami-a11y/issues/new?template=bug_report.yml)
- **Documentation:** [Full docs](https://tatami-a11y-docs.surge.sh)
- **Examples:** See [`examples/`](../examples/) for real-world patterns
