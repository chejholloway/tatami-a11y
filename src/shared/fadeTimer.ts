/**
 * Timers that hide an element once its fade-out is over.
 *
 * Each element has at most one. Showing the element cancels it, so a timer
 * from an earlier fade can't cut a later one short.
 */

interface PendingHide {
  timer: ReturnType<typeof setTimeout>;
  hide: () => void;
}

const pending = new WeakMap<HTMLElement, PendingHide>();

/**
 * Cancel an element's pending hide. Call this when showing the element.
 */
export const cancelHide = (element: HTMLElement): void => {
  const entry = pending.get(element);
  if (!entry) return;
  clearTimeout(entry.timer);
  pending.delete(element);
};

/**
 * Hide an element after its fade-out, replacing any hide already pending.
 *
 * @param element - The element that is fading out
 * @param duration - Length of the fade in milliseconds
 * @param hide - Hides the element
 */
export const hideAfterFade = (element: HTMLElement, duration: number, hide: () => void): void => {
  cancelHide(element);
  const timer = setTimeout(() => {
    pending.delete(element);
    hide();
  }, duration);
  pending.set(element, { timer, hide });
};

/**
 * Hide an element now if it is still fading out. Call this when destroying.
 */
export const finishHide = (element: HTMLElement): void => {
  const entry = pending.get(element);
  if (!entry) return;
  cancelHide(element);
  entry.hide();
};
