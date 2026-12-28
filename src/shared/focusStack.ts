/**
 * Focus stack restoration logic.
 *
 * Manages a stack of focus targets for transient UI components that temporarily
 * steal focus and need to restore it correctly on exit. Skips stale entries
 * (elements removed from DOM) and falls through to blur as last resort.
 */

const MAX_STACK_SIZE = 20;

/**
 * A single entry in the focus restoration stack.
 * Each entry is an {@link HTMLElement} that should receive focus when popped.
 */
type FocusStackEntry = HTMLElement;

let focusStack: FocusStackEntry[] = [];
let initialFocusReference: HTMLElement | null = null;

/**
 * Focus an element and report whether it actually took focus.
 *
 * Detached, disabled and hidden elements ignore `focus()` silently, and so
 * does `<body>`, so callers can't assume the call worked.
 *
 * @param element - The element to focus
 * @returns True when the element now has focus
 */
export const tryFocus = (element: HTMLElement | null | undefined): boolean => {
  if (!element?.isConnected || element === document.body) return false;
  element.focus();
  // Ask the element's own root: document.activeElement only reports the host
  // for anything inside a shadow root.
  return (element.getRootNode() as Document | ShadowRoot).activeElement === element;
};

/**
 * Push an element onto the focus stack.
 *
 * @param element - The element to push
 */
export const pushFocusStack = (element: HTMLElement): void => {
  focusStack.push(element);

  // Cap the stack size to prevent unbounded growth
  if (focusStack.length > MAX_STACK_SIZE) {
    focusStack.shift();
  }
};

/**
 * Pop and restore focus from the stack.
 *
 * Skips entries that can't take focus (removed, disabled or hidden) and falls
 * through to the initial focus reference, then to releasing focus entirely.
 */
export const popFocusStack = (): void => {
  while (focusStack.length > 0) {
    if (tryFocus(focusStack.pop())) return;
  }

  if (tryFocus(initialFocusReference)) return;

  // Last resort: release focus to the document
  (document.activeElement as HTMLElement | null)?.blur();
};

/**
 * Set the initial focus reference.
 *
 * This is the element that had focus before any transient UI stole it.
 *
 * @param element - The element to set as initial reference
 */
export const setInitialFocusReference = (element: HTMLElement): void => {
  initialFocusReference = element;
};

/**
 * Clear the focus stack.
 *
 * Useful for cleanup or when the entire stack should be discarded.
 */
export const clearFocusStack = (): void => {
  focusStack = [];
};
