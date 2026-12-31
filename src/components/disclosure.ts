/**
 * Accessible Disclosure (Show/Hide) Component
 *
 * A simple toggle that follows WAI-ARIA patterns:
 * - Uses aria-expanded and aria-controls to link trigger and content
 * - Announces states via aria-expanded natively (or live region if desired)
 * - Supports keyboard navigation natively via button
 * - Respects reduced motion preference
 */

import { cancelHide, finishHide, hideAfterFade } from "../shared/fadeTimer.js";
import { checkReducedMotion } from "../shared/reducedMotion.js";

/**
 * Options for configuring the {@link Disclosure} component.
 */
export interface DisclosureOptions {
  /**
   * The button or element that triggers the show/hide toggle.
   */
  trigger: HTMLElement;
  /**
   * The content panel that is shown and hidden.
   */
  content: HTMLElement;
  /**
   * Called when the disclosure is toggled.
   *
   * @param isExpanded - Whether the content is now expanded
   */
  onToggle?: (isExpanded: boolean) => void;
}

/**
 * An accessible disclosure (show/hide) component following WAI-ARIA patterns.
 *
 * Links a trigger element to a content panel using `aria-expanded` and
 * `aria-controls`. The trigger can be any element (typically a button).
 *
 * @example
 * ```typescript
 * const disclosure = new Disclosure({
 *   trigger: document.getElementById('disclosure-trigger'),
 *   content: document.getElementById('disclosure-content'),
 * });
 * ```
 */
export class Disclosure {
  private trigger: HTMLElement;
  private content: HTMLElement;
  private isExpanded: boolean = false;
  private onToggle?: (isExpanded: boolean) => void;

  private triggerClickHandler = () => this.toggle();

  /**
   * @param options - Configuration options for the disclosure
   */
  constructor(options: DisclosureOptions) {
    this.trigger = options.trigger;
    this.content = options.content;
    this.onToggle = options.onToggle;

    this.init();
  }

  private init(): void {
    this.content.setAttribute("data-tatami-component", "disclosure");
    // Ensure content has an ID for aria-controls
    if (!this.content.id) {
      this.content.id = `disclosure-${Math.random().toString(36).substr(2, 9)}`;
    }

    // Set up ARIA attributes
    this.trigger.setAttribute("aria-expanded", "false");
    this.trigger.setAttribute("aria-controls", this.content.id);

    // Attach event listeners
    this.trigger.addEventListener("click", this.triggerClickHandler);

    this.hideContent();
  }

  /**
   * Toggle the disclosure between expanded and collapsed states.
   */
  public toggle(): void {
    if (this.isExpanded) {
      this.collapse();
    } else {
      this.expand();
    }
  }

  /**
   * Expand the disclosure content.
   */
  public expand(): void {
    if (this.isExpanded) return;
    this.isExpanded = true;

    this.trigger.setAttribute("aria-expanded", "true");
    this.showContent();

    this.onToggle?.(true);
  }

  /**
   * Collapse the disclosure content.
   */
  public collapse(): void {
    if (!this.isExpanded) return;
    this.isExpanded = false;

    this.trigger.setAttribute("aria-expanded", "false");
    this.hideContent();

    this.onToggle?.(false);
  }

  private showContent(): void {
    const prefersReducedMotion = checkReducedMotion();
    cancelHide(this.content);
    this.content.style.display = "block";

    if (!prefersReducedMotion) {
      this.content.style.transition = "opacity 0.2s ease, max-height 0.2s ease";
      this.content.style.opacity = "0";
      this.content.style.maxHeight = "0";

      requestAnimationFrame(() => {
        this.content.style.opacity = "1";
        this.content.style.maxHeight = "1000px"; // Arbitrary max-height for simple transition
      });
    }
  }

  private hideContent(): void {
    const prefersReducedMotion = checkReducedMotion();

    if (!prefersReducedMotion) {
      this.content.style.opacity = "0";
      this.content.style.maxHeight = "0";

      hideAfterFade(this.content, 200, () => {
        this.content.style.display = "none";
      });
    } else {
      this.content.style.display = "none";
    }
  }

  /**
   * Remove all event listeners and clean up the disclosure.
   */
  public destroy(): void {
    this.trigger.removeEventListener("click", this.triggerClickHandler);

    if (this.isExpanded) {
      this.collapse();
    }
    finishHide(this.content);
  }
}
