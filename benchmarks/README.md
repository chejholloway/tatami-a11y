# Performance Benchmarks

Automated performance testing for tatami-a11y components.

---

## Quick Start

```bash
# Run all benchmarks
pnpm run bench

# Run specific benchmark
pnpm run bench:bundle      # Bundle size analysis
pnpm run bench:mount       # Component mount time
```

---

## Benchmarks

### 1. Bundle Size (`bundle-size.mjs`)

Gzips the built `dist/index.mjs` without minifying it, so it reads higher than the minified sizes in the main README. The single component number is an estimate, not a measurement.

**Metrics:**
- Full package size (all 16 components)
- Single component size (e.g., Modal only)
- Tree-shaking savings percentage

**Output:**
```
Full package (all 16 components): 24.0 KB (gzip)
Single component (Modal only):    5.0 KB (gzip)
Tree-shaking savings:             79%
```

---

### 2. Component Mount Time (`mount-time.mjs`)

Measures initialization performance.

**Metrics:**
- Cold mount (first initialization)
- Warm mount (subsequent initializations)
- Average across 1000 iterations

**Output:**
```
Modal (cold):    0.91ms
Modal (warm):    0.76ms
Dropdown (cold): 2.37ms
Dropdown (warm): 2.98ms
Accordion (cold): 0.23ms
Accordion (warm): 0.10ms
```

---

## CI Integration

Add to `.github/workflows/ci.yml`:

```yaml
- name: Run benchmarks
  run: pnpm run bench

- name: Check performance regression
  run: |
    if [ $(cat benchmarks/results/bundle-size.txt) -gt 25000 ]; then
      echo "Bundle size exceeded 25KB threshold"
      exit 1
    fi
```

---

## Comparison with other libraries

See the table in the [main README](../README.md#why-tatami-a11y).

---

## Adding New Benchmarks

Create `benchmarks/your-benchmark.mjs`:

```js
import { performance } from 'node:perf_hooks';

const iterations = 1000;
const times = Array.from({ length: iterations }, (_, i) => {
  const start = performance.now();
  
  // your operation here
  
  const end = performance.now();
  return end - start;
});

const average = times.reduce((sum, t) => sum + t, 0) / iterations;
console.log(`Average: ${average.toFixed(2)}ms`);
```

Add to `package.json`:
```json
{
  "scripts": {
    "bench:your-name": "node benchmarks/your-benchmark.mjs"
  }
}
```
