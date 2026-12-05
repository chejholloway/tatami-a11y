# Angular Adapter for tatami-a11y

Angular-specific integration for tatami-a11y components, leveraging modern Angular features (Angular 14+).

For most Angular apps, the safest integration is the framework-agnostic `tatami()` adapter inside `ngAfterViewInit` / `ngOnDestroy`. This guide covers the optional Angular helpers: `TatamiService`, standalone directives, and signal-friendly patterns.

The directive helpers currently cover `Dropdown`, `Modal`, `Tabs`, and `Accordion`. Use `TatamiService` (or `tatami()` directly) for the other components.

---

## Installation

```bash
npm install tatami-a11y@^2.0.0
# or
pnpm add tatami-a11y@^2.0.0
# or
yarn add tatami-a11y@^2.0.0
```

---

## Features

- ✅ **Standalone directives** for declarative usage
- ✅ **Injectable service** for imperative control
- ✅ **Angular signals** support (Angular 16+)
- ✅ **Lazy loading** of components
- ✅ **TypeScript** strict mode compatible
- ✅ **Tree-shakable** - only import what you need

---

## Usage Patterns

### Pattern 1: Directive-based (Recommended)

Attach components declaratively using directives:

```typescript
import { Component } from '@angular/core';
import { TatamiDropdownDirective } from 'tatami-a11y/adapters/angular';

@Component({
  standalone: true,
  imports: [TatamiDropdownDirective],
  template: `
    <button #trigger>Menu</button>
    <div [tatamiDropdown]="{ trigger: trigger, menu: menu }">
      <div #menu role="menu">
        <div role="menuitem">Item 1</div>
        <div role="menuitem">Item 2</div>
      </div>
    </div>
  `,
})
export class MyComponent {}
```

### Pattern 2: Service-based with Signals (Angular 16+)

Use signals for reactive state management:

```typescript
import { Component, ElementRef, viewChild, effect, inject } from '@angular/core';
import { TatamiService } from 'tatami-a11y/adapters/angular';
import { Modal } from 'tatami-a11y';

@Component({
  standalone: true,
  template: `
    <button #trigger>Open Modal</button>
    <div #modal role="dialog" aria-modal="true">
      Modal content
    </div>
  `,
})
export class MyComponent {
  private tatami = inject(TatamiService);
  
  trigger = viewChild<ElementRef>('trigger');
  modal = viewChild<ElementRef>('modal');
  
  constructor() {
    effect((onCleanup) => {
      const triggerEl = this.trigger()?.nativeElement;
      const modalEl = this.modal()?.nativeElement;
      
      if (!triggerEl || !modalEl) return;
      
      const ctrl = this.tatami.create(Modal, {
        trigger: triggerEl,
        modal: modalEl,
      });
      
      onCleanup(() => ctrl.destroy());
    });
  }
}
```

### Pattern 3: Imperative API

Use the service for full control:

```typescript
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { TatamiService } from 'tatami-a11y/adapters/angular';
import { Toast } from 'tatami-a11y';

@Component({
  selector: 'app-my-component',
  template: `<button (click)="showToast()">Show Toast</button>`,
})
export class MyComponent implements OnInit, OnDestroy {
  private tatami = inject(TatamiService);
  private toastCtrl = this.tatami.create(Toast, {});

  showToast() {
    this.toastCtrl.show('Hello from Angular!', { variant: 'success' });
  }

  ngOnDestroy() {
    this.toastCtrl.destroy();
  }
}
```

---

## Available Directives

### `[tatamiDropdown]`

Dropdown menu with keyboard navigation.

```html
<button #trigger>Menu</button>
<div [tatamiDropdown]="{ trigger: trigger, menu: menu }">
  <div #menu role="menu">
    <div role="menuitem">Item 1</div>
    <div role="menuitem">Item 2</div>
  </div>
</div>
```

**Options:**
- `trigger: HTMLElement` - Button that opens the menu
- `menu: HTMLElement` - Menu container
- `onOpen?: () => void` - Callback when menu opens
- `onClose?: () => void` - Callback when menu closes

---

### `[tatamiModal]`

Modal dialog with focus trap.

```html
<button #trigger>Open Modal</button>
<div [tatamiModal]="{ trigger: trigger, modal: modal, backdrop: backdrop }">
  <div #backdrop class="backdrop"></div>
  <div #modal role="dialog" aria-modal="true">
    <h2>Modal Title</h2>
    <p>Modal content</p>
    <button>Close</button>
  </div>
</div>
```

**Options:**
- `trigger: HTMLElement` - Button that opens the modal
- `modal: HTMLElement` - Modal container
- `backdrop?: HTMLElement` - Backdrop element (optional)
- `onOpen?: () => void` - Callback when modal opens
- `onClose?: () => void` - Callback when modal closes

---

### `[tatamiTabs]`

Tabs with keyboard navigation.

```html
<div [tatamiTabs]="{ container: tabsContainer, onTabChange: handleTabChange }">
  <div #tabsContainer>
    <div role="tablist">
      <button role="tab" aria-selected="true">Tab 1</button>
      <button role="tab">Tab 2</button>
      <button role="tab">Tab 3</button>
    </div>
    <div role="tabpanel">Panel 1 content</div>
    <div role="tabpanel" hidden>Panel 2 content</div>
    <div role="tabpanel" hidden>Panel 3 content</div>
  </div>
</div>
```

**Options:**
- `container: HTMLElement` - Container with tablist and panels
- `onTabChange?: (index: number) => void` - Callback when tab changes

---

### `[tatamiAccordion]`

Accordion with expand/collapse.

```html
<div [tatamiAccordion]="{ container: accordionContainer, allowMultiple: false }">
  <div #accordionContainer>
    <button aria-controls="panel1" aria-expanded="false">Section 1</button>
    <div id="panel1" role="region" hidden>Content 1</div>
    
    <button aria-controls="panel2" aria-expanded="false">Section 2</button>
    <div id="panel2" role="region" hidden>Content 2</div>
  </div>
</div>
```

**Options:**
- `container: HTMLElement` - Container with headers and panels
- `allowMultiple?: boolean` - Allow multiple panels open (default: `false`)

---

## TatamiService API

Injectable service for creating components imperatively.

```typescript
import { inject } from '@angular/core';
import { TatamiService } from 'tatami-a11y/adapters/angular';
import { Modal } from 'tatami-a11y';

export class MyComponent {
  private tatami = inject(TatamiService);
  
  createModal() {
    const ctrl = this.tatami.create(Modal, {
      trigger: this.triggerEl,
      modal: this.modalEl,
    });
    
    // Use controller
    ctrl.open();
    
    // Clean up later
    ctrl.destroy();
  }
}
```

**Methods:**
- `create<O>(ComponentClass, options: O): TatamiController` - Create a component controller

---

## Importing Directives

### Standalone Components (Recommended)

```typescript
import { Component } from '@angular/core';
import { TATAMI_DIRECTIVES } from 'tatami-a11y/adapters/angular';

@Component({
  standalone: true,
  imports: [TATAMI_DIRECTIVES], // Import all directives
  template: `...`,
})
export class MyComponent {}
```

### Individual Directives

```typescript
import {
  TatamiDropdownDirective,
  TatamiModalDirective,
  TatamiTabsDirective,
  TatamiAccordionDirective,
} from 'tatami-a11y/adapters/angular';

@Component({
  standalone: true,
  imports: [TatamiDropdownDirective, TatamiModalDirective],
  template: `...`,
})
export class MyComponent {}
```

### NgModule (Legacy)

```typescript
import { NgModule } from '@angular/core';
import { TATAMI_DIRECTIVES } from 'tatami-a11y/adapters/angular';

@NgModule({
  imports: [TATAMI_DIRECTIVES],
  exports: [TATAMI_DIRECTIVES],
})
export class MyModule {}
```

---

## TypeScript Configuration

Ensure your `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "moduleResolution": "bundler", // or "node16"
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true
  }
}
```

---

## Modern Angular Features

The helpers are designed around current Angular patterns:

- **Standalone directives** — no NgModule required
- **`inject()`** — modern dependency injection
- **Signals and `effect()`** — signal-friendly lifecycle patterns (Angular 16+; `viewChild` signal queries require Angular 17+)
- **Lazy loading** — components loaded on-demand

---

## Common Patterns

### Form Integration

```typescript
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TatamiDropdownDirective } from 'tatami-a11y/adapters/angular';

@Component({
  standalone: true,
  imports: [FormsModule, TatamiDropdownDirective],
  template: `
    <label for="country">Country</label>
    <button #trigger id="country">{{ selectedCountry() || 'Select' }}</button>
    <div [tatamiDropdown]="{ trigger: trigger, menu: menu }">
      <div #menu role="menu">
        <div role="menuitem" (click)="selectCountry('USA')">USA</div>
        <div role="menuitem" (click)="selectCountry('Canada')">Canada</div>
      </div>
    </div>
  `,
})
export class CountrySelector {
  selectedCountry = signal<string | null>(null);
  
  selectCountry(country: string) {
    this.selectedCountry.set(country);
  }
}
```

### Conditional Rendering

```typescript
import { Component, signal } from '@angular/core';
import { TatamiModalDirective } from 'tatami-a11y/adapters/angular';

@Component({
  imports: [TatamiModalDirective],
  template: `
    <button #trigger (click)="showModal.set(true)">Open Modal</button>

    @if (showModal()) {
      <div [tatamiModal]="{ trigger: trigger, modal: modal, onClose: onModalClose }">
        <div #modal role="dialog" aria-modal="true">
          <h2>Modal Title</h2>
          <button (click)="onModalClose()">Close</button>
        </div>
      </div>
    }
  `,
})
export class ConditionalModal {
  showModal = signal(false);
  onModalClose = () => this.showModal.set(false);
}
```

---

## Troubleshooting

### "Cannot find module 'tatami-a11y/adapters/angular'"

**Solution:** Ensure your build tool resolves `.js` extensions in imports. Add to `tsconfig.json`:

```json
{
  "compilerOptions": {
    "moduleResolution": "bundler"
  }
}
```

### "document is not defined" (SSR)

**Solution:** Lazy-load components client-side only:

```typescript
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';

export class MyComponent {
  private platformId = inject(PLATFORM_ID);
  
  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Create component here
    }
  }
}
```

### Directives not working in production

**Solution:** Ensure directives are imported in your component or module.

---

## See Also

- [tatami-a11y README](../README.md)
- [Migration Guide](./MIGRATION.md)
- [Best Practices](./BEST_PRACTICES.md)
- [FAQ](./FAQ.md)
