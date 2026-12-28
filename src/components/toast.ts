/**
 * Accessible Toast Notification Component
 *
 * Toast notifications that follow WAI-ARIA patterns:
 * - Renders into polite/assertive live regions for screen reader announcements
 * - Auto-dismissal with configurable duration
 * - Pauses on hover/focus, resumes on leave/blur
 * - Focus stack for keyboard navigation (Alt+T to jump to toasts)
 * - Supports multiple variants (info, success, warning, error)
 * - Respects reduced motion preference
 * - HMR-safe singleton pattern
 */

import { tryFocus } from "../shared/focusStack.js";
import { checkReducedMotion } from "../shared/reducedMotion.js";
import { registerCleanup } from "../shared/globalRegistry.js";

/**
 * Variant type for a toast notification.
 * - `info`: Neutral informational message
 * - `success`: Positive confirmation message
 * - `warning`: Cautionary message
 * - `error`: Error or problem message
 */
export type ToastVariant = "info" | "success" | "warning" | "error";

/**
 * Screen position for the toast stack container.
 */
export type ToastPosition =
  | "top-right"
  | "top-left"
  | "top-center"
  | "bottom-right"
  | "bottom-left"
  | "bottom-center";

/**
 * Options for displaying a single toast notification via {@link Toast.show}.
 */
export interface ToastOptions {
  /**
   * The visual and semantic variant of the toast.
   * @default 'info'
   */
  variant?: ToastVariant;
  /**
   * Duration in milliseconds before auto-dismissal.
   * Set to 0 or less to disable auto-dismissal.
   * @default 5000
   */
  duration?: number;
  /**
   * Optional custom ID for the toast. If not provided, one is auto-generated.
   * Reusing the ID of an active toast replaces that toast.
   */
  id?: string;
}

/**
 * Internal representation of an active toast notification.
 */
interface ActiveToast {
  /** Unique identifier for the toast. */
  id: string;
  /** The DOM element representing the toast. */
  element: HTMLElement;
  /** Auto-dismiss timeout ID, or null if not scheduled. */
  timer: number | null;
  /** Exit animation cleanup timeout ID, or null. */
  cleanupTimer: number | null;
  /** Full duration in milliseconds (set at creation). */
  totalDurationMs: number;
  /** Remaining milliseconds (decreased while paused). */
  remainingMs: number;
  /** Timestamp when the current timer started, or null. */
  startTimestamp: number | null;
  /** Whether the pointer is over the toast. */
  isHovered: boolean;
  /** Whether focus is inside the toast. */
  isFocused: boolean;
}

const TOAST_VARIANT_TO_ROLE: Record<ToastVariant, "status" | "alert"> = {
  info: "status",
  success: "status",
  warning: "alert",
  error: "alert",
};

const DEFAULT_AUTO_DISMISS_DURATION_MS = 5000;
const MAX_SIMULTANEOUS_TOASTS = 5;
const EXIT_ANIMATION_DURATION_MS = 200;
const MAX_FOCUS_STACK_SIZE = 20;
const GLOBAL_LISTENERS_KEY = "__toastGlobalListeners__";

/**
 * An accessible toast notification system following WAI-ARIA live region patterns.
 *
 * Uses polite/assertive live regions based on variant severity, supports
 * auto-dismissal with pause-on-hover/focus, provides Alt+T keyboard shortcut
 * to jump focus to the latest toast, and respects reduced motion preference.
 *
 * The Toast class uses a static API — all methods are called on the class itself,
 * not on instances. It uses an HMR-safe singleton pattern via {@link createSingleton}.
 *
 * @example
 * ```typescript
 * Toast.show('File saved successfully', { variant: 'success' });
 * Toast.error('Connection lost');
 * Toast.configure({ position: 'bottom-right' });
 * ```
 */
export class Toast {
  private static stackWrapper: HTMLElement | null = null;
  private static politeLiveRegion: HTMLElement | null = null;
  private static assertiveLiveRegion: HTMLElement | null = null;
  private static toastPlacement: ToastPosition = "top-right";
  private static activeToasts = new Map<string, ActiveToast>();
  private static toastIdCounter = 0;
  private static focusStack: HTMLElement[] = [];
  private static initialFocusReference: HTMLElement | null = null;
  private static globalFocusInHandler: ((e: FocusEvent) => void) | null = null;
  private static globalKeydownHandler: ((e: KeyboardEvent) => void) | null = null;

  private static checkReducedMotion(): boolean {
    return checkReducedMotion();
  }

  private static isInsideToast(el: EventTarget | null): boolean {
    if (!(el instanceof Element)) return false;
    return !!el.closest(".toast");
  }

  /**
   * Match Alt+T across platforms and layouts.
   *
   * macOS types a dagger for Option+T, and non-Latin layouts report their own
   * letter, so `key` alone misses both. The physical-key fallback is limited to
   * non-Latin letters so Dvorak's Alt+Y (on the physical T key) isn't hijacked.
   * Ctrl is excluded because Windows reports AltGr as Ctrl+Alt.
   */
  private static isFocusToastShortcut(e: KeyboardEvent): boolean {
    if (!e.altKey || e.ctrlKey || e.metaKey) return false;
    const key = e.key.toLowerCase();
    return key === "t" || key === "\u2020" || (e.code === "KeyT" && !/^[a-z]$/.test(key));
  }

  private static createStackWrapper(): HTMLElement {
    const wrapper = document.createElement("div");
    wrapper.className = "toast-stack";
    wrapper.setAttribute("data-position", this.toastPlacement);
    document.body.appendChild(wrapper);
    return wrapper;
  }

  private static createLiveRegion(liveType: "polite" | "assertive"): HTMLElement {
    const region = document.createElement("div");
    region.className = `toast-region toast-region--${liveType}`;
    region.setAttribute("aria-live", liveType);
    region.setAttribute("aria-atomic", "false");
    region.setAttribute("aria-label", "Notifications");
    return region;
  }

  private static ensureLiveRegions(): void {
    const existingWrapper = document.querySelector(".toast-stack");
    if (existingWrapper) {
      this.stackWrapper = existingWrapper as HTMLElement;
      this.stackWrapper.setAttribute("data-position", this.toastPlacement);
    } else {
      this.stackWrapper = this.createStackWrapper();
    }

    const existingPolite = this.stackWrapper.querySelector(".toast-region--polite");
    if (existingPolite) {
      this.politeLiveRegion = existingPolite as HTMLElement;
    } else {
      this.politeLiveRegion = this.createLiveRegion("polite");
      this.stackWrapper.appendChild(this.politeLiveRegion);
    }

    const existingAssertive = this.stackWrapper.querySelector(".toast-region--assertive");
    if (existingAssertive) {
      this.assertiveLiveRegion = existingAssertive as HTMLElement;
    } else {
      this.assertiveLiveRegion = this.createLiveRegion("assertive");
      this.stackWrapper.appendChild(this.assertiveLiveRegion);
    }
  }

  private static configureToastPlacement(options: { position?: ToastPosition } = {}): void {
    this.toastPlacement = options.position ?? this.toastPlacement;
    this.ensureLiveRegions();
    if (this.stackWrapper) {
      this.stackWrapper.setAttribute("data-position", this.toastPlacement);
    }
  }

  private static scheduleToastDismissal(toastRecord: ActiveToast): void {
    if (toastRecord.totalDurationMs <= 0) return;
    toastRecord.startTimestamp = Date.now();
    toastRecord.timer = window.setTimeout(
      () => this.dismissToast(toastRecord.id),
      toastRecord.remainingMs,
    );
  }

  private static pauseToastTimer(toastRecord: ActiveToast): void {
    if (!toastRecord.timer) return;

    clearTimeout(toastRecord.timer);
    toastRecord.timer = null;

    const elapsed = Date.now() - (toastRecord.startTimestamp ?? 0);
    toastRecord.remainingMs = Math.max(0, toastRecord.remainingMs - elapsed);
  }

  private static resumeToastTimer(toastRecord: ActiveToast): void {
    if (
      toastRecord.totalDurationMs <= 0 ||
      toastRecord.timer ||
      !this.activeToasts.has(toastRecord.id)
    )
      return;
    // Either one alone keeps it paused: a passing mouse must not restart the
    // countdown on a toast the keyboard user is still inside.
    if (toastRecord.isHovered || toastRecord.isFocused) return;
    this.scheduleToastDismissal(toastRecord);
  }

  /**
   * Hand focus back to the page: the last place the user was, then older Alt+T
   * origins, then release it.
   */
  private static restoreFocusToPage(): void {
    const candidates = [this.initialFocusReference, ...this.focusStack.reverse()];
    this.focusStack = [];
    if (candidates.some(tryFocus)) return;
    (document.activeElement as HTMLElement | null)?.blur();
  }

  private static dismissToast(toastId: string, opts: { immediate?: boolean } = {}): void {
    const toastRecord = this.activeToasts.get(toastId);
    if (!toastRecord) return;

    if (toastRecord.timer) clearTimeout(toastRecord.timer);
    if (toastRecord.cleanupTimer) clearTimeout(toastRecord.cleanupTimer);
    this.activeToasts.delete(toastId);

    const isFocusedInside = toastRecord.element.contains(document.activeElement);
    if (isFocusedInside) {
      const toastValues = [...this.activeToasts.values()];
      const nextToast = toastValues[toastValues.length - 1];
      if (nextToast) {
        (nextToast.element.querySelector(".toast__close") as HTMLElement)?.focus();
      } else {
        this.restoreFocusToPage();
      }
    }

    if (this.checkReducedMotion() || opts.immediate) {
      toastRecord.element.remove();
      return;
    }

    toastRecord.element.classList.add("toast--hide");

    const cleanup = () => {
      if (toastRecord.cleanupTimer) clearTimeout(toastRecord.cleanupTimer);
      toastRecord.element.remove();
    };

    toastRecord.element.addEventListener("transitionend", cleanup, { once: true });
    toastRecord.cleanupTimer = window.setTimeout(cleanup, EXIT_ANIMATION_DURATION_MS + 100);
  }

  private static dismissAllToasts(opts: { immediate?: boolean } = {}): void {
    [...this.activeToasts.keys()].forEach((id) => this.dismissToast(id, opts));
  }

  private static setupGlobalListeners(): void {
    if (typeof window === "undefined") return;

    const previous = (window as unknown as Record<string, unknown>)[GLOBAL_LISTENERS_KEY] as
      | {
          focusin?: (e: FocusEvent) => void;
          keydown?: (e: KeyboardEvent) => void;
          initialFocusReference?: HTMLElement;
        }
      | undefined;

    // Already ours. Re-registering would lose track of where the user was.
    if (previous?.keydown && previous.keydown === this.globalKeydownHandler) return;

    if (previous) {
      if (previous.focusin) {
        window.removeEventListener("focusin", previous.focusin);
      }
      if (previous.keydown) {
        window.removeEventListener("keydown", previous.keydown);
      }
    }

    this.initialFocusReference = previous?.initialFocusReference?.isConnected
      ? previous.initialFocusReference
      : (document.activeElement as HTMLElement | null);

    this.globalFocusInHandler = (e: FocusEvent) => {
      if (e.target instanceof Element && !this.isInsideToast(e.target)) {
        this.initialFocusReference = e.target as HTMLElement;
      }
    };

    this.globalKeydownHandler = (e: Event) => {
      if (!(e instanceof KeyboardEvent)) return;
      if (!this.isFocusToastShortcut(e)) return;
      const toastValues = [...this.activeToasts.values()];
      const latestToast = toastValues[toastValues.length - 1];
      if (!latestToast) return;

      e.preventDefault();

      const current = document.activeElement;
      if (current && current !== document.body && !this.isInsideToast(current)) {
        this.focusStack.push(current as HTMLElement);
        if (this.focusStack.length > MAX_FOCUS_STACK_SIZE) {
          this.focusStack.shift();
        }
      }
      (latestToast.element.querySelector(".toast__close") as HTMLElement)?.focus();
    };

    window.addEventListener("focusin", this.globalFocusInHandler);
    window.addEventListener("keydown", this.globalKeydownHandler);

    const getInitialFocusReference = () => this.initialFocusReference;
    (window as unknown as Record<string, unknown>)[GLOBAL_LISTENERS_KEY] = {
      focusin: this.globalFocusInHandler,
      keydown: this.globalKeydownHandler,
      // A getter, so the next instance reads the current value on HMR reload
      // rather than whatever it was when this one registered.
      get initialFocusReference() {
        return getInitialFocusReference();
      },
    };

    registerCleanup(GLOBAL_LISTENERS_KEY, () => {
      if (this.globalFocusInHandler) {
        window.removeEventListener("focusin", this.globalFocusInHandler);
      }
      if (this.globalKeydownHandler) {
        window.removeEventListener("keydown", this.globalKeydownHandler);
      }
    });
  }

  /**
   * Display a toast notification.
   *
   * Creates the toast element, sets up auto-dismiss and pause-on-hover behavior,
   * renders into the live region that announces it, and manages the active toast limit.
   *
   * @param message - The notification text
   * @param options - Configuration for this toast
   * @returns The toast's unique ID (for use with {@link Toast.dismiss})
   */
  public static show(message: string, options: ToastOptions = {}): string {
    if (typeof document === "undefined") {
      console.warn("[Toast] show() called outside a browser environment; ignoring.");
      return "";
    }

    this.ensureLiveRegions();
    this.setupGlobalListeners();

    const {
      variant = "info",
      duration = DEFAULT_AUTO_DISMISS_DURATION_MS,
      id = `toast-${++this.toastIdCounter}`,
    } = options;
    const ariaRole = TOAST_VARIANT_TO_ROLE[variant];

    // Without this a reused ID orphans the old element: undismissable, and its
    // timer would dismiss the new toast.
    this.dismissToast(id, { immediate: true });

    if (this.activeToasts.size >= MAX_SIMULTANEOUS_TOASTS) {
      const toastKeys = [...this.activeToasts.keys()];
      const oldestToastId = toastKeys[0];
      if (oldestToastId) this.dismissToast(oldestToastId, { immediate: true });
    }

    const toastElement = document.createElement("div");
    toastElement.className = `toast toast--${variant}`;
    toastElement.setAttribute("role", ariaRole);
    toastElement.setAttribute("data-tatami-component", "toast");
    toastElement.dataset.toastId = id;

    const messageSpan = document.createElement("span");
    messageSpan.className = "toast__message";
    messageSpan.textContent = message;

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "toast__close";
    closeButton.setAttribute("aria-label", "Dismiss notification");
    closeButton.textContent = "\u00D7";
    closeButton.addEventListener("click", () => this.dismissToast(id));

    toastElement.append(messageSpan, closeButton);
    toastElement.addEventListener("keydown", (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === "Escape") this.dismissToast(id);
    });

    // The region does the announcing. Calling announce() as well would read
    // every toast twice, and drop messages shown back to back.
    const region = ariaRole === "alert" ? this.assertiveLiveRegion : this.politeLiveRegion;
    region?.appendChild(toastElement);

    const toastRecord: ActiveToast = {
      id,
      element: toastElement,
      timer: null,
      cleanupTimer: null,
      totalDurationMs: duration,
      remainingMs: duration,
      startTimestamp: null,
      isHovered: false,
      isFocused: false,
    };

    this.activeToasts.set(id, toastRecord);
    this.scheduleToastDismissal(toastRecord);

    const holdWhile = (flag: "isHovered" | "isFocused", start: string, end: string) => {
      toastElement.addEventListener(start, () => {
        toastRecord[flag] = true;
        this.pauseToastTimer(toastRecord);
      });
      toastElement.addEventListener(end, () => {
        toastRecord[flag] = false;
        this.resumeToastTimer(toastRecord);
      });
    };
    holdWhile("isHovered", "mouseenter", "mouseleave");
    holdWhile("isFocused", "focusin", "focusout");

    return id;
  }

  /**
   * Display a success toast.
   *
   * @param message - The notification text
   * @param options - Additional configuration
   * @returns The toast's unique ID
   */
  public static success(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, variant: "success" });
  }

  /**
   * Display an error toast (uses assertive live region).
   *
   * @param message - The notification text
   * @param options - Additional configuration
   * @returns The toast's unique ID
   */
  public static error(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, variant: "error" });
  }

  /**
   * Display a warning toast.
   *
   * @param message - The notification text
   * @param options - Additional configuration
   * @returns The toast's unique ID
   */
  public static warning(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, variant: "warning" });
  }

  /**
   * Display an info toast.
   *
   * @param message - The notification text
   * @param options - Additional configuration
   * @returns The toast's unique ID
   */
  public static info(message: string, options?: ToastOptions): string {
    return this.show(message, { ...options, variant: "info" });
  }

  /**
   * Dismiss a specific toast by ID.
   *
   * @param id - The toast's unique ID (returned by {@link Toast.show})
   * @param opts - Options for the dismissal
   * @param opts.immediate - When true, skip the exit animation
   */
  public static dismiss(id: string, opts?: { immediate?: boolean }): void {
    this.dismissToast(id, opts);
  }

  /**
   * Dismiss all active toasts.
   *
   * @param opts - Options for dismissal
   * @param opts.immediate - When true, skip exit animations
   */
  public static dismissAll(opts?: { immediate?: boolean }): void {
    this.dismissAllToasts(opts);
  }

  /**
   * Configure global toast settings.
   *
   * Also creates the (empty) live regions. Call it once at startup, even with no
   * options: screen readers tend to miss content that arrives at the same moment
   * as its region, which can swallow the first polite toast.
   *
   * @param options - Configuration options
   * @param options.position - Screen position for the toast stack
   */
  public static configure(options: { position?: ToastPosition } = {}): void {
    this.configureToastPlacement(options);
  }

  /**
   * Destroy all toast infrastructure.
   *
   * Dismisses all active toasts, removes the stack wrapper from the DOM,
   * and clears all internal state.
   */
  public static destroy(): void {
    this.dismissAllToasts();
    this.stackWrapper?.remove();
    this.stackWrapper = null;
    this.politeLiveRegion = null;
    this.assertiveLiveRegion = null;
    this.activeToasts.clear();
    this.focusStack = [];
  }
}
