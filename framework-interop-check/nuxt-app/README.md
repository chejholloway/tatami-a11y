# Nuxt Framework Interop Test

Tests tatami-a11y compatibility with Nuxt 3.

## Setup

```bash
pnpm install
```

## Run

```bash
pnpm dev
```

Then open http://localhost:3000

## What This Tests

- **Toast (Naive)** - Direct `Toast.show()` calls survive re-renders
- **Toast (Wrapper)** - Toast with ref + onMounted cleanup
- **Dropdown (Naive)** - Direct `new Dropdown()` survives re-renders with onUnmounted cleanup
- **Dropdown (Wrapper)** - `tatami()` utility with automatic destroy

## Expected Results

All 4 tests should PASS after clicking "Re-render" button.

## Notes

- Uses Nuxt 3 (Vue 3 Composition API)
- SSR disabled (`ssr: false` in nuxt.config.ts) for client-side only testing
- Imports tatami-a11y from published npm package
- Uses tatami() adapter from `../adapters/tatami.js`
