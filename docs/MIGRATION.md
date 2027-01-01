# Migration Guide

Migrating to tatami-a11y from other accessibility libraries.

---

## From Radix UI (React)

### Key Differences

| Concept | Radix UI | tatami-a11y |
|---------|----------|-------------|
| **Framework** | React only | Framework-agnostic |
| **API Style** | React components | Class-based + `tatami()` adapter |
| **Bundle** | 95.6 KB (all) | 15.2 KB (all) |
| **Primitives** | Separate packages | Same package |

### Migration Steps

**Before (Radix UI):**
```tsx
import * as Dialog from '@radix-ui/react-dialog';

function MyModal() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content>
          <Dialog.Title>Title</Dialog.Title>
          <Dialog.Description>Description</Dialog.Description>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

**After (tatami-a11y):**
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
      <div ref={modalRef} hidden>
        <h2>Title</h2>
        <p>Description</p>
        <button onClick={() => ctrl.close()}>Close</button>
      </div>
    </>
  );
}
```

**What Changes:**
- Declarative → Imperative (but `tatami()` handles lifecycle)
- JSX components → DOM refs + class instances
- Styled by default → Bring your own styles
- More control over DOM structure

**What Stays the Same:**
- ARIA attributes handled automatically
- Focus management works identically
- Keyboard shortcuts identical

---

## From Headless UI (React/Vue)

### Key Differences

| Concept | Headless UI | tatami-a11y |
|---------|-------------|-------------|
| **Framework** | React, Vue | Any framework |
| **API Style** | Framework components | Class-based |
| **Bundle** | 72.7 KB (all) | 15.2 KB (all) |
| **Vue Support** | Vue 3 only | Any version via `tatami()` |

### Migration Steps (React)

**Before (Headless UI):**
```tsx
import { Menu } from '@headlessui/react';

function MyDropdown() {
  return (
    <Menu>
      <Menu.Button>Options</Menu.Button>
      <Menu.Items>
        <Menu.Item>
          {({ active }) => <a className={active ? 'active' : ''}>Edit</a>}
        </Menu.Item>
        <Menu.Item>
          {({ active }) => <a className={active ? 'active' : ''}>Delete</a>}
        </Menu.Item>
      </Menu.Items>
    </Menu>
  );
}
```

**After (tatami-a11y):**
```tsx
import { useEffect, useRef } from 'react';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Dropdown } from 'tatami-a11y';

function MyDropdown() {
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  
  useEffect(() => {
    const ctrl = tatami(Dropdown, {
      trigger: triggerRef.current,
      menu: menuRef.current,
    });
    
    return () => ctrl.destroy();
  }, []);
  
  return (
    <>
      <button ref={triggerRef}>Options</button>
      <div ref={menuRef} role="menu" hidden>
        <a role="menuitem" href="#">Edit</a>
        <a role="menuitem" href="#">Delete</a>
      </div>
    </>
  );
}
```

---

## From React Aria (React)

### Key Differences

| Concept | React Aria | tatami-a11y |
|---------|------------|-------------|
| **Framework** | React only | Framework-agnostic |
| **API Style** | Hooks | Class-based |
| **Bundle** | 283.8 KB (all) | 15.2 KB (all) |
| **Complexity** | High (many hooks) | Lower (one adapter) |

### Migration Steps

**Before (React Aria):**
```tsx
import { useButton } from '@react-aria/button';
import { useDialog } from '@react-aria/dialog';
import { useOverlay } from '@react-aria/overlays';

function MyModal({ isOpen, onClose }) {
  const { overlayProps, underlayProps } = useOverlay({ isOpen, onClose });
  const { dialogProps } = useDialog({}, ref);
  
  return (
    <div {...underlayProps}>
      <div {...overlayProps} {...dialogProps} ref={ref}>
        Content
      </div>
    </div>
  );
}
```

**After (tatami-a11y):**
```tsx
import { useEffect, useRef } from 'react';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal } from 'tatami-a11y';

function MyModal({ isOpen, onClose }) {
  const triggerRef = useRef(null);
  const modalRef = useRef(null);
  const ctrlRef = useRef(null);
  
  useEffect(() => {
    ctrlRef.current = tatami(Modal, {
      trigger: triggerRef.current,
      modal: modalRef.current,
      onClose,
    });
    
    return () => ctrlRef.current?.destroy();
  }, [onClose]);
  
  useEffect(() => {
    if (isOpen) {
      ctrlRef.current?.open();
    } else {
      ctrlRef.current?.close();
    }
  }, [isOpen]);
  
  return (
    <div ref={modalRef}>Content</div>
  );
}
```

**Benefit:** One adapter (`tatami()`), one cleanup call, done.

---

## From jQuery UI / Bootstrap

### Why Migrate?

- **Modern:** No jQuery dependency
- **Accessible:** WAI-ARIA compliant out of the box
- **Framework-ready:** Works with React/Vue/Svelte
- **Lightweight:** 15.2 KB vs 80KB+ (jQuery UI)

### Migration Steps

**Before (Bootstrap Modal):**
```js
$('#myModal').modal('show');
$('#myModal').on('hidden.bs.modal', function () {
  // cleanup
});
```

**After (tatami-a11y):**
```js
import { Modal } from 'tatami-a11y';

const modal = new Modal({
  trigger: document.getElementById('openBtn'),
  modal: document.getElementById('myModal'),
  onClose: () => {
    // cleanup
  },
});

modal.open();
```

**Benefits:**
- No jQuery dependency (save 30KB+)
- Better keyboard navigation
- Announces changes to screen readers
- Modern ARIA attributes

---

## Common Patterns

### Pattern 1: Controlled Components

**Problem:** You want to control open/close state externally.

**Solution:**
```js
const modal = new Modal({ trigger, modal });

// External control
openButton.addEventListener('click', () => modal.open());
closeButton.addEventListener('click', () => modal.close());

// Listen to state changes
modal.onOpen = () => console.log('opened');
modal.onClose = () => console.log('closed');
```

### Pattern 2: Dynamic Content

**Problem:** Content changes based on state.

**Solution:**
```js
const modal = new Modal({ trigger, modal });

// Update content before opening
trigger.addEventListener('click', () => {
  modal.modal.innerHTML = generateContent();
  modal.open();
});
```

### Pattern 3: Multiple Instances

**Problem:** Same trigger opens different modals.

**Solution:**
```js
const modals = items.map(item => 
  new Modal({
    trigger: item.trigger,
    modal: item.modal,
  })
);

// Clean up all
modals.forEach(m => m.destroy());
```

---

## TypeScript Migration

**Radix UI types:**
```ts
import * as Dialog from '@radix-ui/react-dialog';

type DialogProps = React.ComponentProps<typeof Dialog.Root>;
```

**tatami-a11y types:**
```ts
import { Modal } from 'tatami-a11y';

// Options are typed automatically
const modal = new Modal({
  trigger,  // HTMLElement
  modal,    // HTMLElement
  backdrop, // HTMLElement | undefined
  onOpen,   // () => void | undefined
  onClose,  // () => void | undefined
});
```

---

## Breaking Changes to Expect

### 1. No Auto-Styling

Radix UI, Headless UI, and React Aria all provide some default styles or className props. tatami-a11y is **fully unstyled** — you bring your own CSS.

**Migration:**
- Keep your existing styles
- Add ARIA-aware styles (`[aria-expanded="true"]`, etc.)
- Use `data-tatami-component` attribute for targeting

### 2. Imperative API

React libraries are declarative. tatami-a11y is imperative (but `tatami()` makes it easy).

**Migration:**
- Use `useEffect` (React) or `onMounted` (Vue) for setup
- Call `.destroy()` on cleanup
- Use refs for DOM elements

### 3. No Built-in Transitions

Headless UI and Radix UI have transition helpers. tatami-a11y respects `prefers-reduced-motion` but you handle animations.

**Migration:**
- Add CSS transitions yourself
- Use `checkReducedMotion()` to disable when needed
- Hook into `onOpen`/`onClose` for custom animations

---

## Need Help?

- **Discussions:** [GitHub Discussions](https://github.com/chejholloway/tatami-a11y/discussions)
- **Issues:** [Report a bug](https://github.com/chejholloway/tatami-a11y/issues/new?template=bug_report.yml)
- **Examples:** See `examples/` for real-world patterns

---

## Migration Checklist

- [ ] Install tatami-a11y (`npm install tatami-a11y@^2.0.0`)
- [ ] Import components and `tatami()` adapter
- [ ] Replace declarative components with refs + `useEffect`/`onMounted`
- [ ] Add cleanup via `ctrl.destroy()`
- [ ] Update styles (remove library-specific classes)
- [ ] Test keyboard navigation
- [ ] Test with screen reader
- [ ] Remove old library dependency

---

**Estimated migration time:**
- Small app (1-5 components): 1-2 hours
- Medium app (5-20 components): Half day
- Large app (20+ components): 1-2 days
