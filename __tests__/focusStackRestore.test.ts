import { describe, it, expect, beforeEach } from 'vitest';
import {
  pushFocusStack,
  popFocusStack,
  setInitialFocusReference,
  clearFocusStack,
} from '../src/shared/focusStack.js';

/**
 * Cases where a candidate is still connected but can't actually take focus.
 * Uses toBe throughout: toStrictEqual treats two similar buttons as equal.
 */
const addButton = (id: string, parent: Node = document.body): HTMLButtonElement => {
  const button = document.createElement('button');
  button.id = id;
  parent.appendChild(button);
  return button;
};

describe('popFocusStack with unfocusable candidates', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    clearFocusStack();
    setInitialFocusReference(document.body);
  });

  it('skips a disabled element and restores the next one down', () => {
    const outer = addButton('outer');
    const inner = addButton('inner');
    const current = addButton('current');
    pushFocusStack(outer);
    pushFocusStack(inner);
    current.focus();
    inner.disabled = true;

    popFocusStack();

    expect(document.activeElement).toBe(outer);
  });

  it('releases focus when the only entry is body', () => {
    const current = addButton('current');
    pushFocusStack(document.body);
    current.focus();

    popFocusStack();

    expect(document.activeElement).toBe(document.body);
  });

  it('releases focus when the initial reference is body', () => {
    addButton('current').focus();

    popFocusStack();

    expect(document.activeElement).toBe(document.body);
  });

  it('consumes one entry when the target already has focus', () => {
    const outer = addButton('outer');
    const inner = addButton('inner');
    pushFocusStack(outer);
    pushFocusStack(inner);
    inner.focus();

    popFocusStack();
    expect(document.activeElement).toBe(inner);

    popFocusStack();
    expect(document.activeElement).toBe(outer);
  });

  it('restores an element inside a shadow root', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    const inner = addButton('inner', root);
    const older = addButton('older');
    pushFocusStack(older);
    pushFocusStack(inner);
    addButton('current').focus();

    popFocusStack();

    expect(root.activeElement).toBe(inner);
  });
});
