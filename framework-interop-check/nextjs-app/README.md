# Next.js Framework Interop Test

Tests tatami-a11y compatibility with Next.js 15 (App Router).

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
- **Toast (Wrapper)** - Toast with ref + useEffect cleanup
- **Dropdown (Naive)** - Direct `new Dropdown()` survives re-renders  
- **Dropdown (Wrapper)** - `tatami()` utility with automatic destroy

## Expected Results

All 4 tests should PASS after clicking "Re-render" button.

## Notes

- Uses Next.js App Router (not Pages Router)
- All components are Client Components (`'use client'`)
- Imports tatami-a11y from published npm package
- Uses tatami() adapter from `../../adapters/tatami.js`
