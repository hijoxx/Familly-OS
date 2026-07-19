---
name: frontend-performance
description: Frontend performance audit — Core Web Vitals (LCP, INP, CLS) targets, React-specific patterns (Suspense, code splitting, memoization, virtualization), bundle hygiene, fetch waterfalls. Use when reviewing a slow page, planning a route, or doing a perf pass.
---

# Skill: Frontend Performance Audit

**Focus:** measure, then fix what actually matters. The two outcomes are **Core Web Vitals in the green** and **interaction latency < 200 ms p75**.

Distilled from web.dev / Chrome team Core Web Vitals guidance (LCP, INP, CLS), the React team's RFCs on Suspense + transitions + the compiler, and field data from teams that ship to millions of users.

---

## The 10 hard rules (refuse on sight)

1. **Image without explicit `width` + `height` (or `aspect-ratio`).** Causes CLS. Same applies to lazy-loaded embeds.
2. **Web font without `font-display: swap`** or a preloaded fallback. Causes invisible-text flash.
3. **`<img>` above the fold with `loading="lazy"`.** Forces a second round-trip for the LCP image.
4. **Single-page route imports every page at the root.** Use `React.lazy` per route. Each page gets its own chunk.
5. **List of > 200 items rendered without virtualization** (`react-window` / `@tanstack/virtual`).
6. **Hard sync work > 50 ms** in an event handler. Split with `useTransition` / `startTransition` / `requestIdleCallback`.
7. **Fetching data inside a deep child** when the parent could prefetch. Causes request waterfalls.
8. **No client-side cache** for repeated queries (every navigation re-fetches the same data). Use TanStack Query, SWR, or a hand-rolled keyed cache.
9. **`useEffect(() => { fetch(…) }, [])` in 2026.** Use a data-fetching library — Suspense-friendly, dedup, retries, stale-while-revalidate built in.
10. **Polling for state that should be event-driven.** Subscribe to a WebSocket / SSE / events bus, or rely on TanStack Query's `refetchOnWindowFocus`.

---

## 1. Core Web Vitals — the only metrics that count

| Metric | What it measures | Good | Needs work | Poor |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | When the main content is visible | ≤ 2.5 s | ≤ 4.0 s | > 4.0 s |
| **INP** (Interaction to Next Paint) | Worst-of-page input → next paint | ≤ 200 ms | ≤ 500 ms | > 500 ms |
| **CLS** (Cumulative Layout Shift) | Visual stability | ≤ 0.1 | ≤ 0.25 | > 0.25 |

All p75 over a 28-day window in CrUX. INP replaced FID in March 2024 and is the metric most sites currently fail.

Secondary metrics worth tracking:
- **TTFB** (Time To First Byte) — server speed; aim ≤ 800 ms.
- **FCP** (First Contentful Paint) — perceived speed; aim ≤ 1.8 s.
- **TBT** (Total Blocking Time) — lab approximation of INP; aim ≤ 200 ms.

---

## 2. LCP — making the hero land fast

Pattern stack (apply top-down until LCP is green):

1. **Identify the LCP element.** Lighthouse / Chrome DevTools Performance panel highlights it.
2. **Preload the LCP image / font** in `<head>`: `<link rel="preload" as="image" href="…" fetchpriority="high">`.
3. **Inline critical CSS** for the above-the-fold viewport; defer the rest.
4. **`fetchpriority="high"` on the hero `<img>`**, remove `loading="lazy"` from it.
5. **Server-side render** the hero block when possible; CSR-only apps push LCP at the mercy of the JS bundle.
6. **No client-side redirect** before showing the LCP — handle redirects on the server.

---

## 3. INP — the hard metric

INP is the worst interaction on the page over the session, paint-blocked. Targets:

- **Event handler runs ≤ 50 ms** sync, total work ≤ 200 ms including paint.
- **Yield to the main thread** for any work > 50 ms — `await new Promise(r => setTimeout(r, 0))` or `scheduler.yield()`.
- **`useTransition`** wraps state updates that trigger expensive re-renders (search filtering, large list updates). The interaction stays at 60 fps while the heavy render runs concurrently.
- **`useDeferredValue`** for input → result list. Input stays snappy; the list updates when idle.
- **Debounce text input handlers** for network calls (150–300 ms); throttle scroll / resize handlers.
- **Move heavy compute to a Web Worker** if it persistently blocks > 50 ms. CSV parse, image processing, full-text indexing.

### INP debugging
- Chrome DevTools "Interaction" track shows the stretch from event to next paint.
- web-vitals.js + `INP` reporter logs offenders in the field.
- React DevTools Profiler shows which components renders are the slow path.

---

## 4. CLS — keep the page still

- Every `<img>`, `<iframe>`, `<video>` carries width + height OR `aspect-ratio` CSS.
- Reserve space for **dynamically-injected banners** (cookie, install prompt, ads) with min-height.
- **Skeletons match the final shape** (same dims). A 100 px skeleton replaced by a 300 px panel causes 0.2 CLS instantly.
- **Web fonts**: `size-adjust` + `font-display: swap` + paired metric-compatible fallback.
- **Auto-focus on a below-the-fold element** scrolls the page — avoid.

---

## 5. Bundle hygiene

- **Route-based code splitting** with `React.lazy(() => import('./PageX'))`. Target initial JS ≤ 200 kB gzip; each route chunk ≤ 100 kB gzip.
- **Tree-shake** — bundle analyzer (`rollup-plugin-visualizer`, `vite-plugin-inspect`) on every release. Anything > 30 kB in a route that isn't justified is a finding.
- **Dynamic-import heavy libraries** (chart, editor, calendar) — only load when their feature opens.
- **Avoid duplicate deps** — `npm ls react` shows multiple copies = bug.
- **Audit polyfills** — modern build targets (Chrome ≥ 109, Safari ≥ 16, Firefox ≥ 115) drop ~30 kB of polyfills.

---

## 6. React-specific patterns

### Memoization
- `React.memo` ONLY if the component renders > 5 ms AND receives stable props. Random memo sprinkling is a smell.
- `useCallback` / `useMemo` only when (a) the dep is passed to a memo'd child, (b) it's truly expensive, OR (c) React Compiler isn't enabled.
- **React 19+ Compiler** auto-memoizes — review whether manual memo is still warranted.

### Suspense boundaries
- **Place Suspense at natural loading units** — route, panel, card. Not on leaf components (flashes).
- **Suspense + a meaningful fallback** (skeleton matching final layout), not a generic spinner.
- **Pair with Error Boundaries** at the same level — Suspense doesn't catch errors.

### Lists
- ≤ 50 items: render flat, no virtualization.
- 50–500 items: virtualize if rows are heavy (avatars, charts). Use `@tanstack/virtual`.
- 500+ items: virtualize always; paginate at the API.
- Stable `key` per row — never `index` if items can reorder or paginate.

### Data fetching
- TanStack Query / SWR / RTK Query, not bespoke `useEffect`.
- **Prefetch on hover** for likely-next routes.
- **`staleTime`** > 0 prevents re-fetching on every mount.
- **Optimistic updates** for write actions; rollback on error.

---

## 7. Network

- HTTP/2 or HTTP/3.
- **Brotli** for text assets.
- **Compress images**: AVIF first, WebP fallback, JPEG only as last resort.
- **`srcset` + `sizes`** on hero / cover images.
- **Preconnect** to critical third-party origins.
- **Cache headers**: `immutable` on fingerprinted assets, `stale-while-revalidate` on API responses where possible.

---

## 8. Auditing flow

1. **Lab pass** — Lighthouse (mobile + desktop), DevTools Performance recording on the slowest 2–3 routes. Report LCP, INP simulation, CLS, TBT, JS bundle size.
2. **Field pass** — read CrUX or RUM data. Lab and field diverge; field wins.
3. **Bundle pass** — `vite build && npx vite-bundle-visualizer`. Flag any route > 200 kB JS gzip.
4. **Network waterfall** — DevTools Network panel with throttling (Fast 3G or Slow 4G). Note serial fetches that could be parallel.
5. **Interaction pass** — record one INP-relevant interaction per route (typing, opening a modal, sorting a list). Note worst paint.
6. **Render pass** — React DevTools Profiler. Note any commit > 16 ms.
7. **Report** with priority:
   - **P0** — Core Web Vitals red on any major route.
   - **P1** — Vitals yellow OR clear interaction lag (INP > 200 ms).
   - **P2** — Bundle/cache hygiene, missing prefetch, missing memo.

---

## 9. Tools

| Layer | Tool |
|---|---|
| Lab | Lighthouse, WebPageTest, Chrome DevTools Performance |
| Field | web-vitals.js → analytics, Sentry / Datadog RUM |
| Bundle | rollup-plugin-visualizer, vite-bundle-visualizer, source-map-explorer |
| React | React DevTools Profiler |
| Why-Did-You-Render | dev-time noise reduction |

---

## 10. Refuse to recommend

- **Premature SSR** if the site is interactive-heavy and authenticated. SSR adds infrastructure cost for unclear LCP wins on logged-in pages.
- **Service workers** as a perf fix. They are an offline tool, not a speed-up.
- **Adding a CDN as the first action** — measure first.
- **Manual `React.memo`-everything** — the compiler and the profiler decide where it pays.

---

## 11. References

- web.dev — Core Web Vitals.
- web.dev — INP (Interaction to Next Paint).
- React docs — Suspense, useTransition, useDeferredValue.
- TanStack Query docs — request waterfalls.
- HTTP Archive 2025 Almanac — performance chapter.
