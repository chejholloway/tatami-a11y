/**
 * [Component Name] Component
 *
 * Brief description of what this component does and which ARIA pattern it implements.
 *
 * WAI-ARIA Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/[pattern-name]/
 *
 * NOTE: This is a template file. When creating a new component:
 * 1. Copy this file to src/components/yourComponent.ts
 * 2. The import paths below are correct for src/components/ location
 * 3. Replace all instances of "ComponentName" with your component name
 * 4. Update the ARIA pattern URL
 */

import { announce } from "../shared/announcer.js";
import { pushFocusStack, popFocusStack } from "../shared/focusStack.js";
import { checkReducedMotion } from "../shared/reducedMotion.js";

/**
 * Options for configuring the {@link ComponentName} component.
 */
export interface ComponentNameOptions {
  /**
   * The trigger element (e.g., button that opens the component).
   */
  trigger: HTMLElement;

  /**
   * The main component element.
   */
  container: HTMLElement;

  /**
   * Optional callback when component opens/activates.
   */
  onOpen?: () => void;

  /**
   * Optional callback when component closes/deactivates.
   */
  onClose?: () => void;
}

/**
 * An accessible [Component Name] component following WAI-ARIA patterns.
 *
 * Features:
 * - Full keyboard navigation
 * - Screen reader announcements
 * - Focus management
 * - Reduced motion support
 *
 * @example
 * ```typescript
 * const component = new ComponentName({
 *   trigger: document.getElementById('trigger'),
 *   container: document.getElementById('container'),
 * });
 * ```
 */
export class ComponentName {
  private trigger: HTMLElement;
  private container: HTMLElement;
  private isOpen: boolean = false;
  private onOpen?: () => void;
  private onClose?: () => void;

  // Event handlers (store refs for cleanup)
  private triggerClickHandler: () => void = () => this.toggle();
  private containerKeydownHandler: (e: KeyboardEvent) => void = (e) => this.handleKeyDown(e);
  private documentClickHandler: (e: MouseEvent) => void = (e) => this.handleClickOutside(e);

  /**
   * @param options - Configuration options for the component
   */
  constructor(options: ComponentNameOptions) {
    this.trigger = options.trigger;
    this.container = options.container;
    this.onOpen = options.onOpen;
    this.onClose = options.onClose;

    this.init();
  }

  private init(): void {
    // Add data attribute for core library identification
    this.container.setAttribute("data-tatami-component", "component-name");

    // Set up ARIA attributes
    this.trigger.setAttribute("aria-haspopup", "true");
    this.trigger.setAttribute("aria-expanded", "false");
    this.container.setAttribute("role", "region"); // or appropriate role
    this.container.setAttribute("aria-hidden", "true");

    // Set up event listeners
    this.trigger.addEventListener("click", this.triggerClickHandler);
    this.container.addEventListener("keydown", this.containerKeydownHandler);
  }

  /**
   * Opens/activates the component.
   */
  public open(): void {
    if (this.isOpen) return;

    this.isOpen = true;

    // Update ARIA attributes
    this.trigger.setAttribute("aria-expanded", "true");
    this.container.setAttribute("aria-hidden", "false");

    // Show container (remove hidden attribute)
    this.container.removeAttribute("hidden");

    // Save focus for restoration
    pushFocusStack(this.trigger);

    // Announce to screen readers
    announce("Component opened");

    // Add click outside listener
    setTimeout(() => {
      document.addEventListener("click", this.documentClickHandler);
    }, 0);

    // Call callback
    this.onOpen?.();
  }

  /**
   * Closes/deactivates the component.
   */
  public close(): void {
    if (!this.isOpen) return;

    this.isOpen = false;

    // Update ARIA attributes
    this.trigger.setAttribute("aria-expanded", "false");
    this.container.setAttribute("aria-hidden", "true");

    // Hide container
    this.container.setAttribute("hidden", "");

    // Restore focus
    popFocusStack();

    // Announce to screen readers
    announce("Component closed");

    // Remove click outside listener
    document.removeEventListener("click", this.documentClickHandler);

    // Call callback
    this.onClose?.();
  }

  /**
   * Toggles the component open/closed state.
   */
  public toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // Escape key closes component
    if (e.key === "Escape") {
      e.preventDefault();
      this.close();
    }

    // Add other keyboard handlers as needed
    // Examples: Arrow keys, Home, End, Enter, Space
  }

  private handleClickOutside(e: MouseEvent): void {
    const target = e.target as Node;

    // Close if click is outside container and trigger
    if (!this.container.contains(target) && !this.trigger.contains(target)) {
      this.close();
    }
  }

  /**
   * Cleans up all event listeners and state.
   * Always call this when removing the component.
   */
  public destroy(): void {
    // Remove event listeners
    this.trigger.removeEventListener("click", this.triggerClickHandler);
    this.container.removeEventListener("keydown", this.containerKeydownHandler);
    document.removeEventListener("click", this.documentClickHandler);

    // Reset ARIA attributes
    this.trigger.removeAttribute("aria-haspopup");
    this.trigger.removeAttribute("aria-expanded");
    this.container.removeAttribute("role");
    this.container.removeAttribute("aria-hidden");
    this.container.removeAttribute("data-tatami-component");

    // Reset state
    this.isOpen = false;
  }
}
