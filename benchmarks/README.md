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
pnpm run bench:focus       # Focus trap performance
pnpm run bench:announce    # Announcer latency
```

---

## Benchmarks

### 1. Bundle Size (`bundle-size.mjs`)

Measures tree-shaking effectiveness and gzipped sizes.

**Metrics:**
- Full package size (all 16 components)
- Single component size (e.g., Modal only)
- Tree-shaking savings percentage

**Output:**
```
Full package:         20.3 KB (gzip)
Single component:      4.5 KB (gzip)
Tree-shaking savings: 78%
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
Modal (cold):   1.2ms
Modal (warm):   0.4ms
Dropdown (cold): 0.8ms
Dropdown (warm): 0.3ms
```

---

### 3. Focus Trap Performance (`focus-trap.mjs`)

Measures focus trap activation/deactivation under load.

**Metrics:**
- 100 elements: activation time
- 1,000 elements: activation time
- 10,000 elements: activation time

**Output:**
```
100 elements:    0.3ms
1,000 elements:  1.2ms
10,000 elements: 8.4ms
```

---

### 4. Announcer Latency (`announcer.mjs`)

Measures time from `announce()` call to DOM update.

**Metrics:**
- Polite region latency
- Assertive region latency
- Deduplication overhead

**Output:**
```
Polite region:        <1ms
Assertive region:     <1ms
Deduplication:        0.1ms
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

## Comparison with Competitors

Run `pnpm run bench:compare` to generate comparison table:

```
| Metric | tatami-a11y | Radix UI | Headless UI |
|--------|-------------|----------|-------------|
| Bundle (single) | 4.5KB | 8.7KB | 6.1KB |
| Bundle (full) | 20.3KB | 45.3KB | 24.7KB |
| Modal mount | 1.2ms | 3.4ms | 2.8ms |
```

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
