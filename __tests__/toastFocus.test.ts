import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { Toast as ToastClass } from '../src/components/toast.js';

/** Keyboard, focus, timer and announcement paths. Basics are in toast.test.ts. */
let Toast: typeof ToastClass;

const loadToast = async (): Promise<typeof ToastClass> => {
  vi.resetModules();
  return (await import('../src/components/toast.js')).Toast;
};

const addButton = (id: string): HTMLButtonElement => {
  const button = document.createElement('button');
  button.id = id;
  document.body.appendChild(button);
  return button;
};

/** Dispatches from the focused element, as a browser would. */
const press = (init: KeyboardEventInit): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  document.activeElement!.dispatchEvent(event);
  return event;
};
const pressAltT = (init: KeyboardEventInit = {}) =>
  press({ key: 't', code: 'KeyT', altKey: true, ...init });
const pressEscape = () => press({ key: 'Escape' });
const toastElement = (id: string) =>
  document.querySelector(`[data-toast-id="${id}"]`) as HTMLElement;
const closeButton = (id: string) => toastElement(id).querySelector('button') as HTMLElement;
const focusedToastId = () =>
  (document.activeElement?.closest('.toast') as HTMLElement | null)?.dataset.toastId;

beforeEach(async () => {
  vi.useFakeTimers();
  document.body.innerHTML = '';
  Toast = await loadToast();
});

afterEach(() => {
  Toast.destroy();
  vi.useRealTimers();
});

describe('Toast Alt+T', () => {
  it('focuses the most recent toast across both live regions', () => {
    Toast.error('older', { duration: 0 });
    const latest = Toast.info('newer', { duration: 0 });

    expect(pressAltT().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeButton(latest));
  });

  it.each([
    ['Caps Lock', { key: 'T' }],
    ['macOS, where Option+T types a dagger', { key: '†' }],
    ['a Cyrillic layout', { key: 'е' }],
  ])('works with %s', (_label, init) => {
    const id = Toast.show('hello', { duration: 0 });
    pressAltT(init);
    expect(focusedToastId()).toBe(id);
  });

  it.each([
    ['T without Alt', { altKey: false }],
    ['Ctrl+Alt+T (also how Windows reports AltGr+T)', { ctrlKey: true }],
    ['Cmd+Option+T', { metaKey: true }],
    ['Alt+Y on Dvorak, which sits on the physical T key', { key: 'y' }],
  ])('ignores %s', (_label, init) => {
    Toast.show('hello', { duration: 0 });
    expect(pressAltT(init).defaultPrevented).toBe(false);
    expect(focusedToastId()).toBeUndefined();
  });
});

describe('Toast focus restoration', () => {
  it('returns to the page after Alt+T then Escape', () => {
    const button = addButton('page');
    button.focus();
    Toast.show('hello', { duration: 0 });

    pressAltT();
    pressEscape();

    expect(document.activeElement).toBe(button);
  });

  it('returns to an element focused before the first toast, without Alt+T', () => {
    const button = addButton('page');
    button.focus();
    const id = Toast.show('hello', { duration: 0 });

    closeButton(id).focus();
    pressEscape();

    expect(document.activeElement).toBe(button);
  });

  it('keeps tracking the page focus when another toast is shown', () => {
    const button = addButton('page');
    Toast.show('first', { id: 'first', duration: 0 });
    button.focus();
    closeButton('first').focus();
    Toast.show('second', { id: 'second', duration: 0 });

    pressEscape();
    expect(focusedToastId()).toBe('second');
    pressEscape();

    expect(document.activeElement).toBe(button);
  });

  it('prefers the most recent page element over an older Alt+T origin', () => {
    const older = addButton('older');
    const newer = addButton('newer');
    const id = Toast.show('hello', { duration: 0 });

    older.focus();
    pressAltT();
    newer.focus();
    closeButton(id).focus();
    pressEscape();

    expect(document.activeElement).toBe(newer);
  });

  it('skips a target that has since been disabled', () => {
    const button = addButton('submit');
    button.focus();
    Toast.show('Saving', { duration: 0 });

    pressAltT();
    button.disabled = true;
    pressEscape();

    expect(document.activeElement).toBe(document.body);
  });

  it('releases focus right away when nothing on the page was focused', () => {
    const id = Toast.show('hello', { duration: 0 });

    pressAltT();
    pressEscape();

    expect(toastElement(id).classList.contains('toast--hide')).toBe(true);
    expect(document.activeElement).toBe(document.body);
  });

  it('remembers the page focus target across an HMR reload', async () => {
    const button = addButton('page');
    Toast.show('old instance', { duration: 0 });
    button.focus();
    button.blur();

    Toast = await loadToast();
    const id = Toast.show('new instance', { duration: 0 });
    closeButton(id).focus();
    pressEscape();

    expect(document.activeElement).toBe(button);
  });
});

describe('Toast auto-dismiss while in use', () => {
  it('stays paused when the pointer leaves but focus is still inside', () => {
    const id = Toast.show('hello', { duration: 1000 });
    pressAltT();
    toastElement(id).dispatchEvent(new Event('mouseenter'));
    toastElement(id).dispatchEvent(new Event('mouseleave'));

    vi.advanceTimersByTime(10_000);

    expect(focusedToastId()).toBe(id);
  });

  it('stays paused when focus leaves but the pointer is still over it', () => {
    const button = addButton('page');
    const id = Toast.show('hello', { duration: 1000 });
    toastElement(id).dispatchEvent(new Event('mouseenter'));
    pressAltT();
    button.focus();

    vi.advanceTimersByTime(10_000);
    expect(toastElement(id)).not.toBeNull();

    toastElement(id).dispatchEvent(new Event('mouseleave'));
    vi.advanceTimersByTime(1300);
    expect(toastElement(id)).toBeNull();
  });
});

describe('Toast id reuse', () => {
  it('replaces the active toast instead of orphaning it', () => {
    Toast.show('Saving', { id: 'save', duration: 1000 });
    Toast.show('Saved', { id: 'save', duration: 0 });
    vi.advanceTimersByTime(10_000);

    const messages = [...document.querySelectorAll('.toast__message')].map((el) => el.textContent);
    expect(messages).toEqual(['Saved']);
  });
});

describe('Toast announcements', () => {
  it.each([
    ['info', 'polite'],
    ['success', 'polite'],
    ['warning', 'assertive'],
    ['error', 'assertive'],
  ] as const)('puts a %s message in exactly one place, a %s region', (variant, politeness) => {
    const id = Toast.show('Only once', { variant, duration: 0 });
    vi.advanceTimersByTime(100); // let any requestAnimationFrame run

    expect(document.body.textContent!.split('Only once')).toHaveLength(2);
    const region = toastElement(id).closest('[aria-live]');
    expect(region?.getAttribute('aria-live')).toBe(politeness);
    // The toast itself carries the role; a second one on the region would
    // make it an alert nested inside an alert.
    expect(region?.hasAttribute('role')).toBe(false);
  });

  it('keeps both messages when two toasts are shown back to back', () => {
    Toast.info('one', { duration: 0 });
    Toast.info('two', { duration: 0 });

    const region = document.querySelector('.toast-region--polite');
    expect(region?.querySelectorAll('.toast')).toHaveLength(2);
  });

  it('creates empty regions from configure(), so the first toast lands in an existing one', () => {
    Toast.configure();
    const region = document.querySelector('.toast-region--polite');
    expect(region?.childElementCount).toBe(0);

    const id = Toast.info('hello', { duration: 0 });
    expect(region?.contains(toastElement(id))).toBe(true);
  });
});
