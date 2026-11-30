/**
 * @module angular
 *
 * Angular adapter for tatami-a11y components.
 *
 * Provides directives and services for integrating tatami-a11y components
 * into Angular applications (Angular 14+). Leverages Angular's dependency
 * injection, lifecycle hooks, and signals (Angular 16+) for reactive state.
 *
 * ## Usage Patterns
 *
 * ### Pattern 1: Directive-based (Recommended)
 *
 * ```ts
 * import { Component } from '@angular/core';
 * import { TatamiDropdownDirective } from 'tatami-a11y/adapters/angular';
 *
 * @Component({
 *   standalone: true,
 *   imports: [TatamiDropdownDirective],
 *   template: `
 *     <button #trigger>Menu</button>
 *     <div [tatamiDropdown]="{ trigger: trigger, menu: menu }">
 *       <div #menu role="menu">
 *         <div role="menuitem">Item 1</div>
 *         <div role="menuitem">Item 2</div>
 *       </div>
 *     </div>
 *   `,
 * })
 * export class MyComponent {}
 * ```
 *
 * ### Pattern 2: Service-based with Signals
 *
 * ```ts
 * import { Component, ElementRef, viewChild, effect } from '@angular/core';
 * import { TatamiService } from 'tatami-a11y/adapters/angular';
 * import { Modal } from 'tatami-a11y';
 *
 * @Component({
 *   standalone: true,
 *   template: `
 *     <button #trigger>Open Modal</button>
 *     <div #modal>Modal content</div>
 *   `,
 * })
 * export class MyComponent {
 *   private tatami = inject(TatamiService);
 *
 *   trigger = viewChild<ElementRef>('trigger');
 *   modal = viewChild<ElementRef>('modal');
 *
 *   constructor() {
 *     effect((onCleanup) => {
 *       const ctrl = this.tatami.create(Modal, {
 *         trigger: this.trigger()?.nativeElement,
 *         modal: this.modal()?.nativeElement,
 *       });
 *       onCleanup(() => ctrl.destroy());
 *     });
 *   }
 * }
 * ```
 *
 * ### Pattern 3: Imperative API
 *
 * ```ts
 * import { Component, OnInit, OnDestroy } from '@angular/core';
 * import { TatamiService } from 'tatami-a11y/adapters/angular';
 * import { Toast } from 'tatami-a11y';
 *
 * @Component({
 *   template: `<button (click)="showToast()">Show Toast</button>`,
 * })
 * export class MyComponent implements OnInit, OnDestroy {
 *   private tatami = inject(TatamiService);
 *   private toastCtrl = this.tatami.create(Toast, {});
 *
 *   showToast() {
 *     this.toastCtrl.show('Hello from Angular!', { variant: 'success' });
 *   }
 *
 *   ngOnDestroy() {
 *     this.toastCtrl.destroy();
 *   }
 * }
 * ```
 */

import {
  Directive,
  Injectable,
  Input,
  OnInit,
  OnDestroy,
  ElementRef,
  inject,
} from '@angular/core';

// Import tatami core adapter
import { tatami, TatamiController } from './tatami.js';

// ─── TatamiService ────────────────────────────────────────────────────────────

/**
 * Injectable service for creating and managing tatami-a11y components.
 *
 * Provides a simple factory method `create()` that wraps the core `tatami()`
 * adapter. Use this in components that need imperative control over component
 * lifecycle.
 *
 * @example
 * ```ts
 * import { Component, inject, OnDestroy } from '@angular/core';
 * import { TatamiService } from 'tatami-a11y/adapters/angular';
 * import { Modal } from 'tatami-a11y';
 *
 * @Component({...})
 * export class MyComponent implements OnDestroy {
 *   private tatami = inject(TatamiService);
 *   private modalCtrl = this.tatami.create(Modal, {
 *     trigger: this.triggerEl,
 *     modal: this.modalEl,
 *   });
 *
 *   ngOnDestroy() {
 *     this.modalCtrl.destroy();
 *   }
 * }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class TatamiService {
  /**
   * Create a tatami controller for a component.
   *
   * Thin wrapper around the core `tatami()` adapter. Returns a controller
   * with all public methods forwarded and an idempotent `destroy()`.
   *
   * @param ComponentClass - The tatami-a11y component class (e.g., `Dropdown`, `Modal`)
   * @param options - Component-specific options
   * @returns Controller with `destroy()` and forwarded methods
   */
  create<O extends object>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ComponentClass: new (...args: any[]) => object,
    options: O,
  ): TatamiController {
    return tatami(ComponentClass, options);
  }
}

// ─── TatamiDropdownDirective ──────────────────────────────────────────────────

/**
 * Directive for attaching a Dropdown component to an element.
 *
 * Usage:
 * ```html
 * <button #trigger>Menu</button>
 * <div [tatamiDropdown]="{ trigger: trigger, menu: menu }">
 *   <div #menu role="menu">
 *     <div role="menuitem">Item 1</div>
 *   </div>
 * </div>
 * ```
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/menu/|WAI-ARIA Menu Pattern}
 */
@Directive({
  selector: '[tatamiDropdown]',
  standalone: true,
})
export class TatamiDropdownDirective implements OnInit, OnDestroy {
  private tatami = inject(TatamiService);
  private el = inject(ElementRef);
  private ctrl?: TatamiController;

  /**
   * Options for the Dropdown component.
   * Must include `trigger` and `menu` HTMLElements.
   */
  @Input('tatamiDropdown') options!: {
    trigger: HTMLElement;
    menu: HTMLElement;
    onOpen?: () => void;
    onClose?: () => void;
  };

  async ngOnInit() {
    // Lazy-load Dropdown component
    const { Dropdown } = await import('tatami-a11y');
    this.ctrl = this.tatami.create(Dropdown, this.options);
  }

  ngOnDestroy() {
    this.ctrl?.destroy();
  }
}

// ─── TatamiModalDirective ─────────────────────────────────────────────────────

/**
 * Directive for attaching a Modal component to an element.
 *
 * Usage:
 * ```html
 * <button #trigger>Open Modal</button>
 * <div [tatamiModal]="{ trigger: trigger, modal: modal }">
 *   <div #modal role="dialog" aria-modal="true">
 *     Modal content
 *   </div>
 * </div>
 * ```
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/|WAI-ARIA Modal Pattern}
 */
@Directive({
  selector: '[tatamiModal]',
  standalone: true,
})
export class TatamiModalDirective implements OnInit, OnDestroy {
  private tatami = inject(TatamiService);
  private ctrl?: TatamiController;

  @Input('tatamiModal') options!: {
    trigger: HTMLElement;
    modal: HTMLElement;
    backdrop?: HTMLElement;
    onOpen?: () => void;
    onClose?: () => void;
  };

  async ngOnInit() {
    const { Modal } = await import('tatami-a11y');
    this.ctrl = this.tatami.create(Modal, this.options);
  }

  ngOnDestroy() {
    this.ctrl?.destroy();
  }
}

// ─── TatamiTabsDirective ──────────────────────────────────────────────────────

/**
 * Directive for attaching a Tabs component to an element.
 *
 * Usage:
 * ```html
 * <div [tatamiTabs]="{ container: tabsContainer }">
 *   <div #tabsContainer>
 *     <div role="tablist">
 *       <button role="tab">Tab 1</button>
 *       <button role="tab">Tab 2</button>
 *     </div>
 *     <div role="tabpanel">Panel 1</div>
 *     <div role="tabpanel">Panel 2</div>
 *   </div>
 * </div>
 * ```
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/tabs/|WAI-ARIA Tabs Pattern}
 */
@Directive({
  selector: '[tatamiTabs]',
  standalone: true,
})
export class TatamiTabsDirective implements OnInit, OnDestroy {
  private tatami = inject(TatamiService);
  private ctrl?: TatamiController;

  @Input('tatamiTabs') options!: {
    container: HTMLElement;
    onTabChange?: (index: number) => void;
  };

  async ngOnInit() {
    const { Tabs } = await import('tatami-a11y');
    this.ctrl = this.tatami.create(Tabs, this.options);
  }

  ngOnDestroy() {
    this.ctrl?.destroy();
  }
}

// ─── TatamiAccordionDirective ─────────────────────────────────────────────────

/**
 * Directive for attaching an Accordion component to an element.
 *
 * Usage:
 * ```html
 * <div [tatamiAccordion]="{ container: accordionContainer, allowMultiple: false }">
 *   <div #accordionContainer>
 *     <button aria-controls="panel1">Section 1</button>
 *     <div id="panel1" role="region">Content 1</div>
 *     <button aria-controls="panel2">Section 2</button>
 *     <div id="panel2" role="region">Content 2</div>
 *   </div>
 * </div>
 * ```
 *
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/accordion/|WAI-ARIA Accordion Pattern}
 */
@Directive({
  selector: '[tatamiAccordion]',
  standalone: true,
})
export class TatamiAccordionDirective implements OnInit, OnDestroy {
  private tatami = inject(TatamiService);
  private ctrl?: TatamiController;

  @Input('tatamiAccordion') options!: {
    container: HTMLElement;
    allowMultiple?: boolean;
  };

  async ngOnInit() {
    const { Accordion } = await import('tatami-a11y');
    this.ctrl = this.tatami.create(Accordion, this.options);
  }

  ngOnDestroy() {
    this.ctrl?.destroy();
  }
}

// ─── Exports ──────────────────────────────────────────────────────────────────

/**
 * Array of all tatami-a11y Angular directives.
 * Import this in standalone components or NgModule imports.
 *
 * @example
 * ```ts
 * import { Component } from '@angular/core';
 * import { TATAMI_DIRECTIVES } from 'tatami-a11y/adapters/angular';
 *
 * @Component({
 *   standalone: true,
 *   imports: [TATAMI_DIRECTIVES],
 *   template: `...`,
 * })
 * export class MyComponent {}
 * ```
 */
export const TATAMI_DIRECTIVES = [
  TatamiDropdownDirective,
  TatamiModalDirective,
  TatamiTabsDirective,
  TatamiAccordionDirective,
] as const;

/**
 * Re-export core types for convenience.
 */
export type { TatamiController } from './tatami.js';
