# Rendering & Structured Data

Read when debugging "Google can't see what users see" or when shipping/auditing schema.org markup.

---

## 1. Render — does the bot see what the user sees?

**Test method:** Search Console URL inspection → "Test live URL" → "View tested page" → screenshot + rendered HTML.

- **Critical content** (H1, hero copy, primary CTA, structured data) must be in the rendered HTML, not gated behind a click or a long JS task.
- **SPA routes** must have unique titles, descriptions, and canonicals per URL — single-template apps regularly leak the homepage `<title>` onto every route.
- **Hydration timing**: anything beyond 5 s of `domcontentloaded` for primary content is a render risk.
- **404 on the JS chunk** for the page (chunk hash mismatch after deploy) silently strips content from the rendered HTML. Add a fallback.
- **JS that blocks below-the-fold content** is fine. JS that gates above-the-fold content via a "Load more" with no `<noscript>` fallback is not.

### SSR / SSG / dynamic rendering
- Default to SSR or SSG for public, ranking-relevant routes. CSR is acceptable for authenticated dashboards.
- Streaming SSR (React 19 + Suspense) is bot-safe — bots wait for the stream to flush.
- Edge rendering reduces TTFB, which lifts LCP, which lifts rankings.

---

## 2. Structured data (schema.org JSON-LD)

JSON-LD is the recommended format. Put it in `<head>` (or anywhere in `<body>` — both render). Each page declares the types that genuinely match the visible content.

### 2.1 Always-on (site-wide)
- `Organization` (or `LocalBusiness` if you have a physical address) on the homepage with `name`, `url`, `logo`, `sameAs` (social profiles), `contactPoint`. This is the entity Google ties everything else to. See `templates/organization-jsonld.json`.
- `WebSite` with `potentialAction` (SearchAction) to enable the Sitelinks search box.
- `BreadcrumbList` on every non-homepage URL. See `templates/breadcrumb-jsonld.json`.

### 2.2 Per-content-type
| Page type | Schema type |
|---|---|
| Editorial article / blog post | `Article` or `BlogPosting` with `author` (with `sameAs`), `datePublished`, `dateModified`, `image`. See `templates/article-jsonld.json`. |
| Product / SKU page | `Product` with `offers`, `aggregateRating`, `review` (only when truthful and visible). |
| Service / pricing page | `Service` and/or `Offer` with `priceSpecification`. |
| Event | `Event` with `startDate`, `location`, `offers`. |
| Recipe, HowTo, Course, JobPosting, FAQ | Only when the page genuinely matches — fake schema is penalized. |
| Music release / artist (FamilyOs domain) | `MusicAlbum`, `MusicRecording`, `MusicGroup` — links to streaming `sameAs`. |

### 2.3 Validation
- Validate every type against [validator.schema.org](https://validator.schema.org) AND Google's Rich Results Test.
- **Production smoke test**: a CI job that hits the URL, parses JSON-LD, and asserts required props per type. Schema regressions are silent and frequent.
- Monitor Search Console → Enhancements for warnings per rich-result type.

### 2.4 Stable `@id`
- Use stable `@id` URIs to link entities across pages (`Article` → `author` → `Person` → `sameAs` social URLs). Lets Google connect the dots without re-deriving them.

---

## Common pitfalls

- `FAQPage` schema with Q&A pairs that are NOT visible on the page — spam-flagged.
- `Product` with a price in JSON-LD different from the visible price — penalized.
- `Article` with `datePublished` but no `dateModified` — fine; or both but `dateModified` < `datePublished` — broken.
- Forgetting `sameAs` on `Organization`. The entity stays fuzzy in the knowledge graph.
- Multiple JSON-LD blocks of the same type on one page contradicting each other.
