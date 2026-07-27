---
name: seo-technical-audit
description: Technical SEO audit — crawlability, indexability, rendering (CSR/SSR), structured data, hreflang, sitemaps, canonicals, status codes, log analysis. Use when shipping a new public page, migrating routes, debugging missing rankings, or planning the foundations of a public site. Pairs with `frontend-performance` (Core Web Vitals) and `seo-content-strategy` (on-page + topical authority).
---

# Skill: Technical SEO Audit

**Focus:** make sure Googlebot, Bingbot and AI crawlers can find, fetch, render, and index the right URL with the right canonical and the right structured data — every time. Tactics that move rankings live in `seo-content-strategy`; this one keeps the plumbing from leaking.

---

## The 14 hard rules (refuse on sight)

1. **Indexable page returning anything but 200.** 301/302 chains, 404, soft-404, 5xx — blockers. Non-200 is dropped from the render queue.
2. **`robots.txt` blocking JS or CSS bundles** Google needs to render the page.
3. **`noindex` on a page that should rank** (staging leak, CMS default).
4. **Canonical pointing to a different page** than the one being indexed, or to a redirected URL.
5. **No `<title>` or duplicate `<title>`** across templated pages. Never "Untitled".
6. **CSR-only critical content** (price, name, description) not in rendered HTML or hydrated within 5 s.
7. **Hreflang errors** — missing self-reference, asymmetric pairs, invalid ISO codes, on non-canonical URLs.
8. **Sitemap missing, stale (> 30 days), or listing 404/redirected/noindex URLs.**
9. **Mixed content** (HTTPS page loading HTTP resources) or form posting to HTTP.
10. **Parameter explosion** with no canonical or `noindex`.
11. **Pagination as infinite scroll with no `<a href>` paginated links.**
12. **Schema.org markup that doesn't match the visible page** — treated as spam.
13. **Zero or two `<h1>` on a template.** Exactly one.
14. **No `lang` attribute on `<html>`.**

---

## Auditing flow

1. **Inventory** — Screaming Frog / Sitebulb crawl (or representative slice). Export status, title, meta, canonical, indexability, hreflang, schema types.
2. **Cross-check with Search Console** — Coverage, Sitemaps, Page Indexing, Mobile Usability, Enhancements per rich-result type, Core Web Vitals.
3. **Render check** — URL Inspection on 5–10 templates; compare rendered HTML to source HTML.
4. **Hreflang validation** — Merkle / Sitebulb tool if multilingual. See `references/hreflang-international.md`.
5. **Bot log sample** — last 30 days of server logs filtered to known bots. See `references/logs-and-monitoring.md`.
6. **Score findings:**
   - **P0** — blocks indexation of a revenue page (noindex, redirect chain, broken canonical, crawl block).
   - **P1** — degrades indexation quality (duplicate titles, missing schema, hreflang errors, soft 404s).
   - **P2** — hygiene (sitemap dirt, low-value pages clogging crawl, missing breadcrumbs).
7. **Report** — severity, URL pattern (not just one example), evidence (status code, header, screenshot), fix.

---

## Continuous monitoring (post-audit)

| Metric | Cadence | Source | Alarm |
|---|---|---|---|
| Indexed pages (Coverage) | Weekly | Search Console | ± 10 % week-over-week |
| Core Web Vitals p75 | Weekly | Search Console + CrUX | LCP > 2.5 s, INP > 200 ms, CLS > 0.1 |
| Rich result errors | Weekly | Search Console Enhancements | Any new errors |
| Sitemap submission errors | Daily | Search Console | Any |
| 4xx/5xx in bot logs | Daily | Server logs | > 1 % of bot hits |
| Hreflang errors | Monthly | Merkle hreflang validator | Any |
| Crawl frequency per template | Monthly | Server logs | > 50 % drop month-over-month |

Wire alerts into the same channel as production incidents — SEO regressions have a 4-to-6-week feedback loop.

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| Crawl (robots, sitemaps, internal linking, crawl budget) and index (canonical, directives, status codes, duplicate handling) | `references/crawl-and-index.md` |
| Rendering (SSR/SSG/dynamic), Schema.org / JSON-LD types and validation | `references/rendering-and-schema.md` |
| Multilingual / multi-regional (URL strategy, hreflang rules, localization) | `references/hreflang-international.md` |
| Server-log analysis for bots; the full continuous monitoring playbook | `references/logs-and-monitoring.md` |
| What to refuse to recommend (AMP, PageRank sculpting, cloaking, doorways…) | `references/refuse-list.md` |
| Ready-to-paste artifacts | `templates/robots-txt-example.txt`, `templates/organization-jsonld.json`, `templates/article-jsonld.json`, `templates/breadcrumb-jsonld.json` |

---

## FamilyOs-specific notes

- Each BC exposing public read endpoints (artist profile, release, event) declares its own canonical + JSON-LD via the API/SSR adapter. Schema generation is part of the BC's primary adapter.
- A new public route is not "shipped" until: 200 on fresh crawl, self-canonical, indexable, schema validator passes, sitemap entry present, hreflang variants if i18n, Search Console URL inspection green.
- `tests/FamilyOs.ArchitectureTest/` can be extended with an `SeoConventionTests` suite asserting every HTML-returning controller exposes `canonical`, `title`, `meta description`, ≥ 1 JSON-LD block.

---

## References

- Google Search Central — [Documentation](https://developers.google.com/search/docs).
- web.dev — JavaScript SEO, Core Web Vitals.
- schema.org — vocabulary and examples.
- DebugBear, Screaming Frog, Sitebulb, Ahrefs — technical SEO playbooks.
- HTTP Archive — Web Almanac SEO chapter.
