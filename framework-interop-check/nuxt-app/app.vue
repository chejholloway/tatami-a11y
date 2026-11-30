<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { Toast, Dropdown } from 'tatami-a11y';
// @ts-ignore - Import from local adapter
import { tatami } from '../adapters/tatami.js';

// --- Toast Naive ---
const toastCount = ref(0);
const toastResult = ref('Idle');

function handleShowToastNaive() {
  Toast.show('Naive toast message', { variant: 'info' });
  toastResult.value = 'Toast shown';
}

function handleRerenderToastNaive() {
  toastCount.value++;
  setTimeout(() => {
    const toastEl = document.querySelector('.toast');
    if (toastEl && toastEl.isConnected) {
      toastResult.value = 'PASS: Toast survived re-render (naive)';
    } else {
      toastResult.value = 'FAIL: Toast removed from DOM after re-render';
    }
  }, 100);
}

// --- Toast Wrapper ---
const toastWrapCount = ref(0);
const toastWrapResult = ref('Idle');
const toastContainerRef = ref<HTMLDivElement | null>(null);

function handleShowToastWrapper() {
  Toast.show('Wrapper toast message', { variant: 'success' });
  toastWrapResult.value = 'Toast shown';
}

function handleRerenderToastWrapper() {
  toastWrapCount.value++;
  setTimeout(() => {
    const toastEl = document.querySelector('.toast');
    if (toastEl && toastEl.isConnected) {
      toastWrapResult.value = 'PASS: Toast survived re-render (wrapper)';
    } else {
      toastWrapResult.value = 'FAIL: Toast removed from DOM after re-render';
    }
  }, 100);
}

// --- Dropdown Naive ---
const dropdownCount = ref(0);
const dropdownResult = ref('Idle');
const triggerRef = ref<HTMLButtonElement | null>(null);
const menuRef = ref<HTMLDivElement | null>(null);
let dropdownNaive: any = null;

onMounted(() => {
  if (triggerRef.value && menuRef.value) {
    dropdownNaive = new Dropdown({
      trigger: triggerRef.value,
      menu: menuRef.value,
    });
  }
});

onUnmounted(() => {
  dropdownNaive?.destroy();
});

function handleOpenDropdownNaive() {
  try {
    dropdownNaive?.open();
    dropdownResult.value = 'Dropdown opened';
  } catch (e: any) {
    dropdownResult.value = 'ERROR on open: ' + e.message;
  }
}

function handleRerenderDropdownNaive() {
  dropdownCount.value++;
  setTimeout(() => {
    try {
      dropdownNaive?.open();
      const menu = menuRef.value;
      if (menu && menu.getAttribute('aria-hidden') === 'false') {
        dropdownResult.value = 'PASS: Dropdown works after re-render (naive)';
      } else {
        dropdownResult.value = 'FAIL: Dropdown menu not openable after re-render';
      }
    } catch (e: any) {
      dropdownResult.value = 'FAIL ERROR: ' + e.message;
    }
  }, 100);
}

// --- Dropdown Wrapper ---
const dropdownWrapCount = ref(0);
const dropdownWrapResult = ref('Idle');
const triggerWrapRef = ref<HTMLButtonElement | null>(null);
const menuWrapRef = ref<HTMLDivElement | null>(null);
let dropdownWrapCtrl: any = null;

onMounted(() => {
  // tatami() replaces the manual new Dropdown() + destroy() boilerplate.
  // Works for any tatami-a11y component — same three lines every time.
  if (triggerWrapRef.value && menuWrapRef.value) {
    dropdownWrapCtrl = tatami(Dropdown, {
      trigger: triggerWrapRef.value,
      menu: menuWrapRef.value,
    });
  }
});

onUnmounted(() => {
  dropdownWrapCtrl?.destroy();
});

function handleOpenDropdownWrapper() {
  try {
    dropdownWrapCtrl?.open();
    dropdownWrapResult.value = 'Dropdown opened';
  } catch (e: any) {
    dropdownWrapResult.value = 'ERROR on open: ' + e.message;
  }
}

function handleRerenderDropdownWrapper() {
  dropdownWrapCount.value++;
  setTimeout(() => {
    try {
      dropdownWrapCtrl?.open();
      const menu = menuWrapRef.value;
      if (menu && menu.getAttribute('aria-hidden') === 'false') {
        dropdownWrapResult.value = 'PASS: Dropdown works after re-render (tatami() wrapper)';
      } else {
        dropdownWrapResult.value = 'FAIL: Dropdown menu not openable after re-render';
      }
    } catch (e: any) {
      dropdownWrapResult.value = 'FAIL ERROR: ' + e.message;
    }
  }, 100);
}
</script>

<template>
  <div class="app">
    <h1>Nuxt — Framework Interop Test</h1>

    <!-- Toast Naive Test -->
    <div class="test-section">
      <h3>Toast — Naive (no wrapper)</h3>
      <button @click="handleShowToastNaive">Show Toast</button>
      <button @click="handleRerenderToastNaive">Re-render (count: {{ toastCount }})</button>
      <p class="result">{{ toastResult }}</p>
    </div>

    <!-- Toast Wrapper Test -->
    <div class="test-section">
      <h3>Toast — Wrapper (ref + onMounted)</h3>
      <div ref="toastContainerRef" />
      <button @click="handleShowToastWrapper">Show Toast</button>
      <button @click="handleRerenderToastWrapper">Re-render (count: {{ toastWrapCount }})</button>
      <p class="result">{{ toastWrapResult }}</p>
    </div>

    <!-- Dropdown Naive Test -->
    <div class="test-section">
      <h3>Dropdown — Naive (no wrapper)</h3>
      <button ref="triggerRef">Trigger</button>
      <div ref="menuRef">
        <div role="menuitem">Item 1</div>
        <div role="menuitem">Item 2</div>
      </div>
      <button @click="handleOpenDropdownNaive">Open Dropdown</button>
      <button @click="handleRerenderDropdownNaive">Re-render (count: {{ dropdownCount }})</button>
      <p class="result">{{ dropdownResult }}</p>
    </div>

    <!-- Dropdown Wrapper Test -->
    <div class="test-section">
      <h3>Dropdown — Wrapper (tatami() utility)</h3>
      <button ref="triggerWrapRef">Trigger</button>
      <div ref="menuWrapRef">
        <div role="menuitem">Item 1</div>
        <div role="menuitem">Item 2</div>
      </div>
      <button @click="handleOpenDropdownWrapper">Open Dropdown</button>
      <button @click="handleRerenderDropdownWrapper">Re-render (count: {{ dropdownWrapCount }})</button>
      <p class="result">{{ dropdownWrapResult }}</p>
    </div>
  </div>
</template>

<style>
body {
  font-family: system-ui, -apple-system, sans-serif;
  max-width: 800px;
  margin: 2rem auto;
  padding: 1rem;
  line-height: 1.6;
}

h1 {
  color: #333;
  border-bottom: 2px solid #00DC82;
  padding-bottom: 0.5rem;
}

.app {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.test-section {
  border: 1px solid #ddd;
  padding: 1.5rem;
  border-radius: 8px;
  background: #f9f9f9;
}

.test-section h3 {
  margin-top: 0;
  color: #00DC82;
}

button {
  margin: 0.5rem 0.5rem 0.5rem 0;
  padding: 0.5rem 1rem;
  font-size: 1rem;
  border: 2px solid #00DC82;
  background: white;
  color: #00DC82;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

button:hover {
  background: #00DC82;
  color: white;
}

button:focus {
  outline: 2px solid #00DC82;
  outline-offset: 2px;
}

.result {
  margin-top: 1rem;
  padding: 0.75rem;
  border-radius: 4px;
  font-weight: 500;
  background: white;
  border: 1px solid #ddd;
}

.result:empty::before {
  content: 'No result yet';
  color: #999;
}

[role="menuitem"] {
  padding: 0.5rem 1rem;
  cursor: pointer;
}

[role="menuitem"]:hover {
  background: #f0f0f0;
}

/* Toast styles */
.toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 1rem 1.5rem;
  background: #333;
  color: white;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  z-index: 1000;
}

.toast[data-variant="info"] {
  background: #00DC82;
}

.toast[data-variant="success"] {
  background: #00a86b;
}

.toast[data-variant="warning"] {
  background: #ff8c00;
}

.toast[data-variant="error"] {
  background: #d32f2f;
}
</style>
