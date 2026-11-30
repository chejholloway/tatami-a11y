#!/usr/bin/env node

/**
 * Component Mount Time Benchmark
 *
 * Measures initialization performance of components:
 * - Cold mount: first initialization
 * - Warm mount: subsequent initializations after JIT warmup
 *
 * Runs in Node with JSDOM to simulate browser environment.
 */

import { performance } from 'node:perf_hooks';
import { JSDOM } from 'jsdom';

// set up DOM environment — tatami components expect document/window to exist
const dom = new JSDOM('<!DOCTYPE html><body></body>');
global.document = dom.window.document;
global.window = dom.window;

// dynamic import after DOM is ready — components access document at module scope in some helpers
const { Modal, Dropdown, Accordion } = await import('../dist/index.mjs');

const iterations = 1000;

const measureMount = (Component, setupFn) => {
  const times = Array.from({ length: iterations }, (_, i) => {
    const elements = setupFn();
    const start = performance.now();

    const instance = new Component(elements);

    const end = performance.now();

    // clean up to avoid memory leak
    instance.destroy?.();

    return end - start;
  });

  // first 100 iterations are "cold" (JIT warmup), rest are "warm"
  const cold = times.slice(0, 100).reduce((sum, t) => sum + t, 0) / 100;
  const warm = times.slice(100).reduce((sum, t) => sum + t, 0) / (iterations - 100);

  return { cold, warm };
};

console.log('\n⏱️  Component Mount Time Benchmark\n');

// Modal
const modalResults = measureMount(Modal, () => {
  const trigger = document.createElement('button');
  const modal = document.createElement('div');
  const backdrop = document.createElement('div');
  document.body.append(trigger, modal, backdrop);

  return { trigger, modal, backdrop };
});
console.log(`Modal (cold):    ${modalResults.cold.toFixed(2)}ms`);
console.log(`Modal (warm):    ${modalResults.warm.toFixed(2)}ms`);

// Dropdown
const dropdownResults = measureMount(Dropdown, () => {
  const trigger = document.createElement('button');
  const menu = document.createElement('div');
  document.body.append(trigger, menu);

  return { trigger, menu };
});
console.log(`Dropdown (cold): ${dropdownResults.cold.toFixed(2)}ms`);
console.log(`Dropdown (warm): ${dropdownResults.warm.toFixed(2)}ms`);

// Accordion
const accordionResults = measureMount(Accordion, () => {
  const container = document.createElement('div');
  container.innerHTML = `
    <button>Section 1</button>
    <div>Content 1</div>
    <button>Section 2</button>
    <div>Content 2</div>
  `;
  document.body.appendChild(container);

  return { container };
});
console.log(`Accordion (cold): ${accordionResults.cold.toFixed(2)}ms`);
console.log(`Accordion (warm): ${accordionResults.warm.toFixed(2)}ms\n`);

// exit with error if any component takes >5ms (way too slow)
const threshold = 5;
const allTimes = [modalResults, dropdownResults, accordionResults]
  .flatMap(r => [r.cold, r.warm]);

if (allTimes.some(t => t > threshold)) {
  console.error(`❌ Component mount time exceeds ${threshold}ms threshold`);
  process.exit(1);
}

console.log(`✅ All components mount in <${threshold}ms\n`);
