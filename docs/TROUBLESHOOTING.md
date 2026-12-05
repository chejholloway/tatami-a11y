# Troubleshooting Guide

Common issues and solutions when using tatami-a11y.

---

## Table of Contents

- [Installation Issues](#installation-issues)
- [Import Errors](#import-errors)
- [Runtime Errors](#runtime-errors)
- [Framework Integration](#framework-integration)
- [TypeScript Issues](#typescript-issues)
- [Build/Bundle Issues](#buildbundle-issues)
- [Accessibility Issues](#accessibility-issues)

---

## Installation Issues

### npm install fails with "package not found"

**Symptoms:**
```bash
npm ERR! 404 Not Found - GET https://registry.npmjs.org/tatami-a11y
```

**Solutions:**
1. Check spelling: `tatami-a11y` (not `tatami-accessibility`, `tatami-ally`, etc.)
2. Verify npm registry: `npm config get registry` (should be https://registry.npmjs.org/)
3. Clear npm cache: `npm cache clean --force`
4. Try with explicit registry: `npm install tatami-a11y@^2.0.0 --registry=https://registry.npmjs.org/`

---

### Version mismatch / peer dependency warnings

**Symptoms:**
```
npm WARN tatami-a11y@2.0.0 requires a peer of typescript@>=5.0.0
```

**Solutions:**
- Update dependencies: `npm update`
- Install peer dependencies: `npm install typescript@latest`
- Ignore warnings if using JavaScript (TypeScript is optional)

---

## Import Errors

### "Cannot find module 'tatami-a11y'"

**Symptoms:**
```js
import { Modal } from 'tatami-a11y';
// Error: Cannot find module 'tatami-a11y'
```

**Solutions:**
1. Verify installation: `npm list tatami-a11y`
2. Reinstall: `npm install tatami-a11y@^2.0.0`
3. Check `node_modules`: `ls node_modules | grep tatami`
4. Restart dev server after installing

---

###"Cannot resolve 'tatami-a11y/adapters/tatami.js'"

**Symptoms:**
```js
import { tatami } from 'tatami-a11y/adapters/tatami.js';
// Module not found
```

**Solutions:**
- Use exact path from `package.json` exports:
  ```js
  // ✅ Correct
  import { tatami } from 'tatami-a11y/adapters/tatami.js';
  
  // ❌ Wrong (missing .js)
  import { tatami } from 'tatami-a11y/adapters/tatami';
  ```

---

### "Module has no exported member 'XYZ'"

**Symptoms:**
```ts
import { InvalidComponent } from 'tatami-a11y';
// Error: Module has no exported member 'InvalidComponent'
```

**Solutions:**
1. Check exports in [README](../README.md#components)
2. Verify correct component name (case-sensitive)
3. Update to latest version: `npm update tatami-a11y`

---

## Runtime Errors

### "Cannot read property 'addEventListener' of null"

**Symptoms:**
```js
const modal = new Modal({ trigger, modal });
// TypeError: Cannot read property 'addEventListener' of null
```

**Cause:** Elements don't exist in DOM yet.

**Solutions:**

**React:**
```tsx
useEffect(() => {
  // Elements exist after mount
  const ctrl = tatami(Modal, {
    trigger: triggerRef.current,
    modal: modalRef.current,
  });
  return () => ctrl.destroy();
}, []); // Empty deps - run once after mount
```

**Vue:**
```js
onMounted(() => {
  // Elements exist after mount
  ctrl = tatami(Modal, {
    trigger: triggerRef.value,
    modal: modalRef.value,
  });
});
```

**Vanilla JS:**
```js
// Wait for DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const modal = new Modal({
    trigger: document.getElementById('trigger'),
    modal: document.getElementById('modal'),
  });
});
```

---

### "Component.destroy is not a function"

**Symptoms:**
```js
modal.destroy();
// TypeError: modal.destroy is not a function
```

**Cause:** Calling `destroy()` on something other than a component instance.

**Solutions:**
```js
// ✅ Correct
const modal = new Modal({ trigger, modal });
modal.destroy();

// ❌ Wrong
const ctrl = tatami(Modal, { trigger, modal });
Modal.destroy(); // Static method doesn't exist

// ✅ Correct with tatami()
const ctrl = tatami(Modal, { trigger, modal });
ctrl.destroy(); // tatami() forwards destroy()
```

---

### Modal won't close / Focus is stuck

**Symptoms:**
- Modal stays open after clicking close
- Can't Tab out of modal
- Escape key doesn't work

**Solutions:**

1. **Check `destroy()` is called:**
   ```js
   useEffect(() => {
     const ctrl = tatami(Modal, { trigger, modal });
     return () => ctrl.destroy(); // ← MUST clean up
   }, []);
   ```

2. **Don't create duplicate instances:**
   ```js
   // ❌ Wrong - creates new instance every click
   button.addEventListener('click', () => {
     new Modal({ trigger, modal }).open();
   });
   
   // ✅ Right - create once, reuse
   const modal = new Modal({ trigger, modal });
   button.addEventListener('click', () => modal.open());
   ```

3. **Verify Escape key handler:**
   ```js
   // Check if other code is preventing Escape
   document.addEventListener('keydown', (e) => {
     if (e.key === 'Escape') {
       e.stopPropagation(); // ← This breaks modal close
     }
   });
   ```

---

## Framework Integration

### Next.js: "document is not defined"

**Symptoms:**
```
ReferenceError: document is not defined
  at Modal.init (modal.ts:85)
```

**Cause:** Trying to use in Server Component.

**Solutions:**
```tsx
// Add 'use client' directive at top of file
'use client';

import { useEffect, useRef } from 'react';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal } from 'tatami-a11y';

export function ClientModal() {
  // Now runs only in browser
}
```

---

### Nuxt: "navigator is not defined"

**Symptoms:**
```
ReferenceError: navigator is not defined
```

**Solutions:**
```js
// Guard with import.meta.client
onMounted(() => {
  if (import.meta.client) {
    ctrl = tatami(Modal, { trigger, modal });
  }
});
```

---

### React: Components recreated on every render

**Symptoms:**
- Memory leak
- Multiple event listeners attached
- Modal opens multiple times

**Cause:** Creating component instance inside render.

**Solutions:**
```tsx
// ❌ Wrong - runs on every render
function MyComponent() {
  const modal = tatami(Modal, { trigger, modal }); // ← memory leak
  return <div>...</div>;
}

// ✅ Right - run once after mount
function MyComponent() {
  useEffect(() => {
    const ctrl = tatami(Modal, { trigger, modal });
    return () => ctrl.destroy();
  }, []); // ← empty deps
  
  return <div>...</div>;
}
```

---

## TypeScript Issues

### "Type 'null' is not assignable to type 'HTMLElement'"

**Symptoms:**
```ts
const ctrl = tatami(Modal, {
  trigger: triggerRef.current, // Type error
  modal: modalRef.current,
});
```

**Solutions:**

**Option 1: Non-null assertion (if you're sure)**
```ts
const ctrl = tatami(Modal, {
  trigger: triggerRef.current!,
  modal: modalRef.current!,
});
```

**Option 2: Guard check**
```ts
if (triggerRef.current && modalRef.current) {
  const ctrl = tatami(Modal, {
    trigger: triggerRef.current,
    modal: modalRef.current,
  });
}
```

**Option 3: useEffect (always mounted)**
```ts
useEffect(() => {
  // Refs are guaranteed non-null here
  const ctrl = tatami(Modal, {
    trigger: triggerRef.current!,
    modal: modalRef.current!,
  });
  return () => ctrl.destroy();
}, []);
```

---

### "Property 'open' does not exist on type..."

**Symptoms:**
```ts
const ctrl = tatami(Modal, { trigger, modal });
ctrl.open(); // Property 'open' does not exist
```

**Cause:** TypeScript doesn't know about forwarded methods.

**Solutions:**
```ts
// Type ctrl explicitly
import type { Modal } from 'tatami-a11y';

const ctrl = tatami(Modal, { trigger, modal }) as unknown as Modal;
ctrl.open(); // Now TypeScript knows about .open()
```

---

## Build/Bundle Issues

### Bundle size larger than expected

**Symptoms:**
```
Bundle size: 45KB (expected ~22.5KB)
```

**Solutions:**

1. **Check tree-shaking:**
   ```js
   // ❌ Imports everything
   import * as tatami from 'tatami-a11y';
   
   // ✅ Only imports what you need
   import { Modal, Dropdown } from 'tatami-a11y';
   ```

2. **Verify `sideEffects: false` in build:**
   ```json
   // package.json
   {
     "sideEffects": false
   }
   ```

3. **Check bundler config:**
   - Webpack: `optimization.usedExports: true`
   - Rollup: `treeshake: true`
   - Vite: Tree-shaking enabled by default

---

### Vite: "Failed to resolve import"

**Symptoms:**
```
Failed to resolve import "tatami-a11y/adapters/tatami.js"
```

**Solutions:**
```js
// Vite handles .js extensions automatically
import { tatami } from 'tatami-a11y/adapters/tatami.js'; // Works in Vite
```

If still failing:
```js
// vite.config.js
export default {
  resolve: {
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json']
  }
}
```

---

## Accessibility Issues

### Screen reader not announcing modal open

**Symptoms:**
- Modal opens visually
- Screen reader doesn't announce it

**Solutions:**

1. **Check `aria-modal` attribute:**
   ```js
   const modal = document.querySelector('[data-tatami-component="modal"]');
   console.log(modal.getAttribute('aria-modal')); // Should be "true"
   ```

2. **Verify live region:**
   ```js
   import { announce } from 'tatami-a11y';
   
   modal.onOpen = () => {
     announce('Modal opened'); // Manual announcement
   };
   ```

3. **Check `hidden` attribute:**
   ```html
   <!-- Modal should NOT be hidden when open -->
   <div data-tatami-component="modal" aria-hidden="false">
   ```

---

### Keyboard navigation not working

**Symptoms:**
- Tab doesn't move through modal
- Escape doesn't close modal

**Solutions:**

1. **Check focusable elements exist:**
   ```js
   const modal = document.querySelector('[data-tatami-component="modal"]');
   const focusable = modal.querySelectorAll('button, a, input, textarea, select, [tabindex="0"]');
   console.log(focusable.length); // Should be > 0
   ```

2. **Verify focus trap is active:**
   ```js
   // Focus should be trapped inside modal when open
   document.addEventListener('keydown', (e) => {
     if (e.key === 'Tab') {
       console.log('Tab pressed, activeElement:', document.activeElement);
     }
   });
   ```

3. **Check for conflicting event listeners:**
   ```js
   // Other code might be preventing default
   document.addEventListener('keydown', (e) => {
     // ❌ This breaks modal Escape handling
     e.preventDefault();
   });
   ```

---

## Still Stuck?

1. **Enable debug mode:**
   ```js
   import { setTatamiDebug } from 'tatami-a11y/adapters/tatami.js';
   setTatamiDebug(true); // Log warnings in console
   ```

2. **Check browser console** for errors/warnings

3. **Minimal reproduction:**
   - Create a minimal HTML file
   - Test component in isolation
   - Remove framework/build tool complexity

4. **Ask for help:**
   - [GitHub Discussions](https://github.com/chejholloway/tatami-a11y/discussions/new?category=q-a)
   - [Open an issue](https://github.com/chejholloway/tatami-a11y/issues/new?template=bug_report.yml)
   - Include: tatami-a11y version, framework, browser, error message, code sample

---

**See also:**
- [FAQ](./FAQ.md) — Common questions
- [Best Practices](./BEST_PRACTICES.md) — Patterns and anti-patterns
- [Migration Guide](./MIGRATION.md) — Coming from other libraries
