# Comprehensive Assessment — tatami-a11y

Date: 2026-08-02
Scope: full read-only review of the repo as it stands today, grounded in source, tests, build output, CI, and the README. This document is the last part of a three-part wrap-up; it supersedes nothing but records what was independently verified in this pass.

---

## 1. What this project actually delivers

The package is a framework-agnostic, accessibility-first UI primitive + component library for vanilla JavaScript. There are **no runtime dependencies** (`package.json` lists no `dependencies`, only `devDependencies`). Everything ships in two builds (ESM + CJS) plus declarations via tsup, exposed through a hand-written `exports` map (`package.json:8-19`).

Grounded inventory:

- **16 components** in `src/components/` (accordion, carousel, combobox, commandPalette, datePicker, dialog, disclosure, dropdown, menuButton, modal, multiselectListbox, reorderableList, tabs, toast, tooltip, treeView). All are exported from `src/index.ts:34-52`. All 16 have a class-based API and a `destroy()` lifecycle method (see §2).
- **6 shared primitives** in `src/shared/`: `announcer` (`announce`, `useAnnouncer`), `focusTrap`, `focusStack`, `globalRegistry` (`createSingleton`, `registerCleanup`), `reducedMotion`, `rovingTabindex`. Exported from `src/index.ts:16-31`.
- **`tatami()` framework adapter** in `src/adapters/tatami.ts` — a single runtime-reflection-based function that instantiates any component and returns a controller forwarding every public method, with idempotent `destroy()`, dev-mode warnings, and a static-only path for `Toast`. Exported only via the subpath `tatami-a11y/adapters/tatami.js` (`package.json:14-18`), not from the main entry.
- **Test suites**: 24 unit test files in `__tests__/` (jsdom + vitest) and 16 Storybook stories in `stories/` used by the browser-level vitest project (`vitest.config.mjs`).
- **Demo + docs**: a hand-rolled `demo/index.html` (all primitives + components), a Docusaurus content page (`docs/index.md`), TypeDoc-generated API docs (`docs/api/`), and an Astro islands demo (`astro-demo/`) mounting React/Vue/Svelte/plain-JS islands via `tatami()`.
- **Deploy tooling**: `scripts/build-surge.mjs` (builds targets: demo/storybook/docs/astro) and `scripts/deploy.mjs` (actually runs `surge`), plus four `deploy:*` scripts. Surge deploys are **manual only** — nothing deploy-related runs in CI (`.github/workflows/ci.yml` has `verify` and `storybook-tests` jobs only).

The README's headline claims — "16 components, 6 shared primitives, zero runtime dependencies, all implementing WAI-ARIA with verified WCAG 2.2 AA compliance" — are accurate as statements about structure and intent. The numeric test claims are **out of date** (see §3, item G1).

---

## 2. Verified strengths (each backed by something I actually ran or read)

- **746 unit tests pass, 0 fail.** I ran the unit project directly (`vitest run --project=unit`, JSON reporter): `numTotal=746, passedTests=746, failed=0`. The static count of `it(`/`test(` across the 24 files is also exactly 746, and there are zero `.skip`/`.each` usages.
- **`.destroy()` coverage is complete across all 16 components** — this item, previously flagged as never-closed, is now **verified closed**:
  - Every component class implements a public `destroy()` (15 instance methods; `Toast` is a static-only class with `public static destroy()` at `src/components/toast.ts:491`). This is per the source: accordion.ts:280, carousel.ts:276, combobox.ts:310, commandPalette.ts:593, datePicker.ts:813, dialog.ts:202, disclosure.ts:155, dropdown.ts:267, menuButton.ts:241, modal.ts:247, multiselectListbox.ts:327, reorderableList.ts:365, tabs.ts:215, toast.ts:491, tooltip.ts:168, treeView.ts:395.
  - Every component has a dedicated `describe('destroy', …)` test block: accordion.test.ts:275, carousel.test.ts:332, combobox.test.ts:316, commandPalette.test.ts:539, datePicker.test.ts:536, dialog.test.ts:283, disclosure.test.ts:254, dropdown.test.ts:440, menuButton.test.ts:320, modal.test.ts:211, multiselectListbox.test.ts:333, reorderableList.test.ts:266, tabs.test.ts:282, toast.test.ts:148, tooltip.test.ts:246, treeView.test.ts:419.
  - `tatami()` additionally tests destroy idempotency and post-destroy dev warnings (`__tests__/tatami.test.ts:215,247,331`).
- **Tree-shaking works and has real, measured numbers** — the second previously-flagged item is now **verified with numbers** (see §4). `package.json:40` sets `"sideEffects": false`, which is what makes this possible.
- **SSR-safe import** — verified (re-confirmed from the Part-1 audit): every entry point (`dist/index.js`, `dist/adapters/tatami.js`, and the `.mjs` equivalents) imports cleanly in a bare Node process with no DOM. `src/components/` and `src/shared/` only touch DOM globals inside function bodies, never at module scope.
- **CI is real and green**: `.github/workflows/ci.yml` runs `pnpm install --frozen-lockfile` then `lint`, `build`, `typecheck`, `test` in job `verify`, and `build` + Playwright `test-storybook:run` in job `storybook-tests` on both push-to-main and PR. No deploy secrets are needed in CI.
- **Cross-framework interop is evidence-backed**: `framework-interop-check/test-results.json` records 12 PASS results (Toast + Dropdown × naive + wrapper × React/Vue/Svelte) and matches the README's table claim (`README.md:42-48`).
- **Deploy safety was hardened in Part 2** and is consistent: `build-surge.mjs` never throws on a missing env var (falls back to the placeholder `https://your-project-name.surge.sh` with a loud warning, because it runs in CI under `pnpm run build`), while `deploy.mjs` throws naming the exact `.env` variable (`scripts/deploy.mjs` `requireSurgeUrl`). Verified by running both with and without `.env` present. `.env` is gitignored (`.gitignore:37`) and has never been in git history.
- **Consistent style/tooling**: one linter (`oxlint`), one formatter (`oxfmt`), vitest for both test projects, husky + lint-staged pre-commit hook. No `commitlint` and no `commit-msg` hook exist anywhere — commit style is enforced only by convention.

---

## 3. Gaps and shortcomings

Status key: **[addressed]** = already fixed in this project; **[still open]** = not yet fixed; **[new]** = found in this assessment pass.

### G1 — Test-count numbers in the README are wrong / inconsistent. **[still open]**
Actual: **746** unit tests pass (`vitest run --project=unit`). The README claims **742** in the body (`README.md:11,188,222`), the top badge says **732** (`README.md:6`), and the "758 total" figure (`README.md:222`) should be **762** (746 unit + 16 Storybook). The 24-file count is correct. All four numeric claims need updating in the final README sync (Step 3).

### G2 — Real bundle-size / tree-shaking numbers were absent and are now measured. **[addressed in this document — see §4]**
The README had no size claims to correct, but it also had no sizes at all. Numbers are recorded in §4 so a future README edit can cite them without re-measuring.

### G3 — Next.js and Nuxt examples are documented patterns, not harness-verified — README already says so honestly. **[still open, accurately disclosed]**
`README.md:103` carries an explicit disclaimer: these are "standard, current, documented lifecycle patterns … but … haven't been run through the same automated cross-framework harness (a real scaffolded app, forced re-renders, Playwright)". That disclaimer is **accurate** — I confirmed `framework-interop-check/` contains only React, Vue, and Svelte apps (no Next.js app, no Nuxt app, no `next`/`nuxt` dependency anywhere). The three verified frameworks are exactly as the README table claims. No change needed; the disclaimer should stay.

### G4 — `docs/api/` (TypeDoc output) is committed to git. **[new]**
48 generated HTML files under `docs/api/` are tracked (`git ls-files docs/api`). This is regenerated build output (`pnpm run doc:api`), but `.gitignore` only excludes `api-docs/` (`.gitignore:58`), not `docs/api`. The root `build/`, `surge/`, `storybook-static/`, `.docusaurus/` outputs are all properly gitignored — `docs/api` is the outlier.

### G5 — Root `.astro/` directory is committed. **[new]**
`.astro/content.d.ts` and `.astro/types.d.ts` are tracked (the sub-project's own `astro-demo/.astro/` is correctly gitignored at `.gitignore:71`, but the root `.astro/` is not). The only reference to `.astro` types is `astro-demo/src/env.d.ts:1`, which resolves to `astro-demo/.astro/`, **not** the root copy — so the root `.astro/` is unneeded build output.

### G6 — `package.json` `files` array references a PNG that isn't at the listed path. **[new]**
`package.json:23` lists `"shared_a11y_primitives_problem.png"` (bare filename → repo root), but the file lives at `assets/shared_a11y_primitives_problem.png` (verified: no root-level PNG exists). As-is, `npm pack` would **not** include the image in the published package. Fix: either change the `files` entry to `assets/shared_a11y_primitives_problem.png` or relocate the file. The README link (`README.md:28`) correctly points to `./assets/…`.

### G7 — Docusaurus config has the repo-name typo "tatani". **[new]**
`config/docusaurus.config.cjs:32` (`projectName: 'tatani-a11y'`), `:40` (editUrl), `:57` (GitHub href) all use `tatani-a11y` instead of `tatami-a11y`. Also `CHANGELOG.md` has `your-username` placeholder links and at least two `tatani-a11y` compare URLs. Cosmetic but wrong.

### G8 — Orphaned/unreferenced files. **[new — candidates for Step 2 review]**
- `styles/style-modern.css` (root) — 1250 lines, near-duplicate of `demo/style-modern.css`; nothing references `styles/` (no script, HTML, or config). **[candidate for deletion]**
- `demo/style.css` — 10,311 bytes; the theme-switcher JS that would swap to it is commented out (`demo/index.html:1140-1151`); only `style-modern.css` is linked (`demo/index.html:8`). **[candidate for deletion]**
- `config/storybook/main.ts` + `preview.ts` — an unused duplicate of `.storybook/` (paths differ only by one `../` level). Nothing references `config/storybook/`. The live config is `.storybook/` (per `package.json` scripts and `vitest.config.mjs`). **[candidate for deletion]**
- `surge/retro/` — empty directory in gitignored build output (not tracked, no impact, noted for completeness).

### G9 — Minor README / docs gaps.
- The Astro demo URL (`tatami-a11y-astro.surge.sh`, set in `.env`) and the `deploy:astro` script are not mentioned in README "Deployed Sites" (`README.md:140-144`).
- `README.md:217` says "Vitest 4.1.10" — the installed version is 4.1.10 (confirmed via the pnpm store path), so this one is actually accurate.
- `docs/index.md` (Docusaurus) is accurate but minimal; no framework-adapter docs page exists (the adapter is covered only in the README).

### G10 — `config/storybook/` duplicate aside, `docs/` is not built in CI. **[still open — by design]**
`pnpm run doc` (TypeDoc + Docusaurus) runs only manually. CI builds `dist` and Storybook, not docs. Not a defect; noted as a deliberate scope boundary.

---

## 4. Bundle size / tree-shaking — measured numbers

Measured 2026-08-02 by building the package (`dist/`) and bundling consumer-style entry points with **rolldown** (a real devDependency, `rolldown@1.2.1`), then gzipping the output.

Published artifacts (raw → gzip):

| Artifact | Raw | Gzip |
| --- | --- | --- |
| `dist/index.mjs` (ESM, full package) | 126.6 KiB | **22.4 KiB** |
| `dist/index.js` (CJS, full package) | 128.6 KiB | **23.1 KiB** |
| `dist/adapters/tatami.mjs` | 4.1 KiB | **1.3 KiB** |
| `dist/adapters/tatami.js` | 5.2 KiB | **1.6 KiB** |

Consumer-style bundling with tree-shaking (rolldown, `sideEffects: false` honored):

| Import | Raw | Gzip |
| --- | --- | --- |
| `import { Accordion } from "tatami-a11y"` (single component) | 17.7 KiB | **4.5 KiB** |
| `import { Accordion, … all 16 } from "tatami-a11y"` (whole package) | 108.5 KiB | **20.3 KiB** |

Interpretation: tree-shaking is effective — importing one component saves roughly **78%** of the gzipped bundle (4.5 KiB vs 20.3 KiB). The un-bundled `dist/index.mjs` (22.4 KiB gzip) is slightly larger than the rolldown whole-package bundle (20.3 KiB) because rolldown also re-minifies. No per-component entry points are published; consumers rely on named-import tree-shaking, which works.

---

## 5. Prioritized next steps (grounded in findings)

1. **Fix the `package.json` `files` PNG path (G6)** — one-line change, and it affects what actually ships on npm. High value, trivial effort.
2. **Update README test counts (G1)** — 746 unit / 762 total; fix badge (732 → 746 or the total). This is scheduled as Step 3 of this project.
3. **Add the measured size/tree-shaking numbers to the README (G2)** — one short paragraph + table, backed by §4. Optional but cheap and honest.
4. **Correct the "tatani" typo in `config/docusaurus.config.cjs` (G7)** — 3 substitutions.
5. **Review and delete approved orphaned files (G8)** — `styles/`, `demo/style.css`, `config/storybook/` (Step 2 of this project; deletion only after explicit approval).
6. **Gitignore or remove `docs/api/` and root `.astro/` (G4, G5)** — decide whether generated API docs should be committed (they're deployed from `docs/api` by `deploy:docs`), and untrack the root `.astro/` if unused. Requires an explicit user decision before any action; I have made no change.
7. **Optional: mention the Astro demo + `deploy:astro` in the README (G9)** — one bullet in Deployed Sites.
8. **Not recommended now**: adding a Next.js/Nuxt harness, publishing per-component entry points, or wiring docs/deploy into CI. Each is a real feature with real cost and none is required for correctness.

---

## 6. Status of the two items previously flagged and never closed

- **Real bundle size / tree-shaking numbers**: now **measured and recorded** in §4 (gzipped, both single-component and whole-package import). Previously the README had no numbers at all; it now has a source of truth it can cite.
- **Consistent `.destroy()` coverage across all 16 components**: **verified complete** — all 16 components implement `destroy()` and each has dedicated destroy tests (§2). This item is closed.
- **Next.js/Nuxt examples**: still **documented patterns, not harness-verified**, and the README's disclaimer (`README.md:103`) stating exactly that remains **accurate** (§3 G3).
