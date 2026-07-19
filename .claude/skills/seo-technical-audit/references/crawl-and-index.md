# Crawl & Index — detailed playbook

Read this when auditing the crawl/index path: robots.txt, sitemaps, internal linking, canonicals, indexation directives, status codes, duplicates.

---

## 1. Crawl — can the bot reach every URL?

### 1.1 `robots.txt`
- One per host. Served at `/robots.txt` with 200.
- Allow Googlebot, Bingbot, and beneficial AI retrievers (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Google-Extended`) on indexable content.
- Disallow training-only scrapers (`GPTBot`, `CCBot`, `anthropic-ai`) if you want to opt out of training while staying in answer engines.
- Never block `/_next/static/`, `/static/`, `/assets/`, or CSS/JS bundle paths.
- Reference the XML sitemap at the bottom: `Sitemap: https://example.com/sitemap.xml`.
- See `templates/robots-txt-example.txt` for a ready-to-paste version.

### 1.2 Sitemaps
- One sitemap per language/region or per content type when > 10k URLs (split before 50k or 50 MB).
- Submit in Search Console + Bing Webmaster Tools.
- Include `<lastmod>` (truthful — fakery is detected and ignored).
- **Exclude** noindex, canonicalized-to-another, redirected, and 4xx/5xx URLs. A dirty sitemap is a trust hit.

### 1.3 Internal linking for crawl
- Every important URL reachable in ≤ 3 clicks from the homepage.
- Plain `<a href="…">` for navigation. JS-only routing (onclick) is invisible to non-JS crawlers.
- Breadcrumbs on deep pages — both for crawl and for `BreadcrumbList` rich result.
- Avoid pure footer-dump linking ("SEO footer" with 200 keyword anchors). Dilution and possible spam flag.

### 1.4 Crawl budget (large sites only — > 100k URLs)
- Search Console → Crawl Stats. Response time > 1 s p75 caps your own budget.
- Identify and 410 (gone) low-value, low-traffic pages. Reclaim freed budget.
- Block facet/sort/filter combinations producing no unique value with `robots.txt`.

---

## 2. Index — does the right URL get into the index?

### 2.1 Canonicalization
- Every page declares `<link rel="canonical" href="…">` — self-canonical when there's no alternative.
- Canonical URLs are absolute, include protocol, and resolve to 200.
- Pick **one** preferred URL form and 301 the rest: `www` vs apex, trailing slash vs not, lowercase vs mixed case.
- Same canonical across desktop + mobile + AMP variants.

### 2.2 Indexation directives
| Page type | Directive |
|---|---|
| Public landing / blog / product | Indexable, self-canonical |
| Paginated `?page=2…` | Indexable, canonical to itself (NOT to page 1 — deprecated guidance) |
| Filtered facets (low value) | `noindex, follow` OR robots-blocked |
| Login / account / checkout | `noindex, nofollow` |
| Staging / preview environments | `noindex` + HTTP basic auth |
| Internal search results | `noindex` |
| Thank-you / confirmation pages | `noindex` |

### 2.3 Status code hygiene
- Permanent move = 301.
- A/B redirect = 302.
- Removed forever = 410 (faster deindexation than 404).
- Maintenance = 503 with `Retry-After`.
- Soft 404 (page returns 200 with "not found" copy) is a Search Console error. Return 404.

### 2.4 Duplicate content
- Identical content on multiple URLs → canonical to the preferred one.
- Near-duplicates (location pages, variant pages) → make substantively different OR consolidate.
- Cross-domain duplication (syndication) → canonical to the original.

---

## Common pitfalls

- Self-conflicting canonicals (canonical → A from page B; canonical → B from page A). Google picks one for you.
- Mixed signals: `noindex` + canonical to another URL. The noindex wins; the canonical signal is wasted.
- Sitemap listing redirected URLs. Treated as evidence the inventory is unmaintained.
- "Index, follow" stuffed in `<meta name="robots">` — that's the default, harmless but a code smell suggesting copy-paste.
