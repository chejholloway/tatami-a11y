# Best Practices

Patterns, anti-patterns, and common pitfalls when using tatami-a11y.

---

## Table of Contents

1. [Component Lifecycle](#component-lifecycle)
2. [Focus Management](#focus-management)
3. [Announcements](#announcements)
4. [Framework Integration](#framework-integration)
5. [Performance](#performance)
6. [Accessibility](#accessibility)
7. [Common Pitfalls](#common-pitfalls)

---

## Component Lifecycle

### ✅ DO: Always call `destroy()`

```js
// YES — cleanup when done
const modal = new Modal({ trigger, modal });
// ... use modal ...
modal.destroy(); // removes listeners, cleans up state
```

```js
// NO — memory leak
const modal = new Modal({ trigger, modal });
// modal never cleaned up → listeners leak
```

**Why:** Every component adds event listeners. Without `destroy()`, they persist even after the DOM elements are removed.

---

### ✅ DO: Use `tatami()` for automatic cleanup

```tsx
// React — cleanup handled automatically
useEffect(() => {
  const ctrl = tatami(Modal, { trigger: ref.current, modal: dialogRef.current });
  return () => ctrl.destroy(); // cleanup on unmount
}, []);
```

**Why:** `tatami()` returns a controller with `destroy()` forwarded, making cleanup one line.

---

### ❌ DON'T: Create multiple instances for the same elements

```js
// NO — two instances fighting over the same trigger
const modal1 = new Modal({ trigger, modal });
const modal2 = new Modal({ trigger, modal }); // ❌ conflict
```

**Why:** Multiple instances attach duplicate listeners and fight for control.

**Fix:** Destroy the old instance before creating a new one.

---

## Focus Management

### ✅ DO: Use `pushFocusStack()` for transient UI

```js
import { pushFocusStack, popFocusStack } from 'tatami-a11y';

// save current focus before opening modal
pushFocusStack(document.activeElement);

// open modal...

// restore focus when closing
popFocusStack(); // returns focus to saved element
```

**Why:** Screen reader and keyboard users need focus to return after dismissing UI.

---

### ✅ DO: Set initial focus explicitly

```js
const modal = new Modal({ 
  trigger, 
  modal,
  onOpen: () => {
    // set focus to first interactive element or close button
    const firstInput = modal.querySelector('input, button');
    firstInput?.focus();
  }
});
```

**Why:** Users expect focus to move into the modal, not stay on the trigger.

---

### ❌ DON'T: Manually implement focus traps

```js
// NO — reinventing the wheel
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    // manual focus trap logic...
  }
});
```

**Why:** `activateFocusTrap()` handles this correctly, including edge cases.

**Fix:** Use the primitive or a component that uses it (Modal, Dropdown, CommandPalette).

---

## Announcements

### ✅ DO: Announce state changes

```js
import { announce } from 'tatami-a11y';

// user completes action
announce('Task completed');

// urgent error
announce('Error: form submission failed', { urgent: true });
```

**Why:** Screen reader users can't see visual feedback (toasts, color changes).

---

### ✅ DO: Use polite vs assertive correctly

```js
// polite (default) — announces when screen reader is idle
announce('3 items selected'); // doesn't interrupt

// assertive — interrupts immediately
announce('Connection lost', { urgent: true });
```

**Why:** Interrupting too often is jarring. Reserve `urgent: true` for critical errors.

---

### ❌ DON'T: Announce redundant information

```js
// NO — screen reader already announces button text
button.addEventListener('click', () => {
  announce('Submit button clicked'); // ❌ redundant
});
```

**Why:** Screen readers announce interactive elements automatically.

**Fix:** Announce the *result* of the action, not the action itself.

```js
// YES
button.addEventListener('click', () => {
  submitForm();
  announce('Form submitted successfully'); // ✅ result
});
```

---

## Framework Integration

### ✅ DO: Use refs for DOM elements

```tsx
// React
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
```

**Why:** Direct DOM references avoid virtual DOM conflicts.

---

### ✅ DO: Guard with `import.meta.client` in SSR

```ts
// Nuxt / universal rendering
let ctrl;

onMounted(() => {
  if (import.meta.client) { // only run in browser
    ctrl = tatami(Modal, { trigger, modal });
  }
});

onUnmounted(() => ctrl?.destroy());
```

**Why:** `Modal` needs `document` and `window`, which don't exist server-side.

---

### ❌ DON'T: Call `tatami()` outside lifecycle hooks

```tsx
// NO — runs on every render
const MyComponent = () => {
  const ctrl = tatami(Modal, { trigger, modal }); // ❌ memory leak
  
  return <div>...</div>;
};
```

**Why:** Creates a new instance on every render without cleanup.

**Fix:** Move to `useEffect` (React) or `onMounted` (Vue).

---

## Performance

### ✅ DO: Import only what you need

```js
// YES — tree-shaking works
import { Modal, announce } from 'tatami-a11y';
```

```js
// NO — imports everything
import * as tatami from 'tatami-a11y';
```

**Why:** Bundle size: 3.5 KB (Modal only) vs 15.2 KB (all 16), minified and gzipped.

---

### ✅ DO: Reuse primitives across components

```js
import { pushFocusStack, popFocusStack } from 'tatami-a11y';

// custom dropdown
class CustomDropdown {
  open() {
    pushFocusStack(this.trigger); // reuse primitive
    this.menu.hidden = false;
  }
  
  close() {
    this.menu.hidden = true;
    popFocusStack(); // reuse primitive
  }
}
```

**Why:** Don't rebuild focus management from scratch.

---

### ❌ DON'T: Create components in hot paths

```js
// NO — creates new instance on every click
button.addEventListener('click', () => {
  const modal = new Modal({ trigger, modal }); // ❌ wasteful
  modal.open();
});
```

**Fix:** Create once, reuse many times.

```js
// YES
const modal = new Modal({ trigger, modal });

button.addEventListener('click', () => {
  modal.open(); // reuse existing instance
});
```

---

## Accessibility

### ✅ DO: Test with keyboard only

**Before shipping:**
1. Unplug your mouse
2. Navigate with Tab, Enter, Escape, Arrows
3. Ensure everything works

**Common failures:**
- Can't reach interactive elements (missing `tabindex`)
- Can't dismiss modals (Escape not wired up)
- Can't navigate lists (arrow keys don't work)

---

### ✅ DO: Test with screen readers

**Minimum:**
- NVDA (Windows) + VoiceOver (Mac)

**What to check:**
- Correct role announcements ("dialog", "menu", "button")
- State changes announced ("expanded", "collapsed")
- Error messages announced
- Focus restoration works

**See:** `docs/SCREEN_READER_TESTING.md` for full protocol.

---

### ✅ DO: Respect `prefers-reduced-motion`

```js
import { checkReducedMotion } from 'tatami-a11y';

if (!checkReducedMotion()) {
  // safe to animate
  element.classList.add('fade-in');
}
```

**Why:** Motion-sensitive users (vestibular disorders, epilepsy) need animations disabled.

---

### ❌ DON'T: Rely solely on color

```css
/* NO — color-only distinction */
.error { color: red; }
.success { color: green; }
```

**Fix:** Add icons, text, or patterns.

```css
/* YES — color + icon */
.error::before { content: '⚠️'; }
.success::before { content: '✅'; }
```

---

## Common Pitfalls

### Pitfall 1: Forgetting `data-tatami-component`

**Problem:** Core library features depend on this attribute.

**Fix:** All components add it automatically in `init()`. If building custom components, add it:

```js
element.setAttribute('data-tatami-component', 'my-component');
```

---

### Pitfall 2: Not handling edge cases

**Problem:** What if the trigger element is removed before modal closes?

**Solution:** `popFocusStack()` handles this automatically (walks up to nearest focusable ancestor).

**Don't reimplement** — use the primitive.

---

### Pitfall 3: Mixing frameworks incorrectly

**Problem:** React re-renders destroy DOM elements, breaking tatami instances.

**Fix:** Use refs + `useEffect` with proper dependencies.

```tsx
// YES
useEffect(() => {
  const ctrl = tatami(Modal, {
    trigger: triggerRef.current,
    modal: modalRef.current,
  });
  return () => ctrl.destroy();
}, []); // empty deps — only run once
```

---

### Pitfall 4: Not cleaning up on navigation

**Problem:** SPA navigation leaves old instances attached.

**Fix:** Call `destroy()` before navigating away.

```js
// Vue Router
onBeforeUnmount(() => {
  modal.destroy();
});

// React Router (useEffect cleanup)
useEffect(() => {
  return () => modal.destroy();
}, []);
```

---

### Pitfall 5: Hardcoding ARIA attributes

**Problem:** Manually setting `aria-expanded`, `aria-controls`, etc.

**Fix:** Let components handle it.

```html
<!-- NO — manual ARIA -->
<button aria-expanded="false" aria-controls="menu-1">
  Open
</button>

<!-- YES — component handles it -->
<button id="trigger">Open</button>
<div id="menu">...</div>

<script>
  new Dropdown({ trigger, menu }); // adds ARIA automatically
</script>
```

---

## Anti-Patterns

### ❌ Anti-Pattern 1: Nesting focus traps

```js
// NO — nested modals both trapping focus
const modal1 = new Modal({ trigger: btn1, modal: dialog1 });
const modal2 = new Modal({ trigger: btn2, modal: dialog2 });

modal1.open();
modal2.open(); // ❌ two active focus traps conflict
```

**Fix:** Close the first modal before opening the second, or use a single modal with dynamic content.

---

### ❌ Anti-Pattern 2: Storing state in the DOM

```js
// NO — storing state in data attributes
trigger.dataset.isOpen = 'true';
```

**Fix:** Component manages state internally. Query it:

```js
// YES
if (dropdown.isOpen) {
  // ...
}
```

---

### ❌ Anti-Pattern 3: Manipulating component internals

```js
// NO — reaching into private state
modal._isOpen = true; // ❌ private
modal.modal.hidden = false; // ❌ bypasses lifecycle
```

**Fix:** Use public API.

```js
// YES
modal.open(); // ✅ triggers lifecycle, announcements, focus
```

---

## Summary

**Core Principles:**
1. Always call `destroy()` — use `tatami()` to make it easy
2. Use primitives (don't reimplement focus traps, announcements)
3. Test with keyboard + screen reader before shipping
4. Import only what you need (tree-shaking)
5. Let components manage ARIA (don't hardcode)

**Red Flags:**
- Creating instances in render cycles
- Not cleaning up on unmount
- Manual focus traps
- Announcing redundant info
- Nesting focus traps

**Next Steps:**
- Read `docs/MIGRATION.md` if coming from another library
- See `examples/` for real-world patterns
- Check `docs/SCREEN_READER_TESTING.md` for testing protocol
