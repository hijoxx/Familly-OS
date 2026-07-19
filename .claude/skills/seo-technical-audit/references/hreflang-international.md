# Hreflang & International SEO

Read when running a multilingual or multi-regional site, or planning to launch in a new market.

---

## URL strategy

- **Subdirectories** (`/fr/`, `/en/`) — consolidate authority, easiest to manage. **Default recommendation.**
- **Subdomains** (`fr.example.com`) — separate analytics, separate authority. Only when geo-located hosting matters.
- **ccTLDs** (`example.fr`) — strongest geo-targeting, separate authority, separate operational overhead. Only when serious about the market.

---

## Hreflang rules

- **Self-reference** every alternate (each page lists itself).
- **Symmetric pairs**: if A says "alternate is B", B must say "alternate is A".
- Use ISO 639-1 for language + ISO 3166-1 alpha-2 for region: `fr`, `fr-CA`, `en-GB`, `es-419`. NOT `en-UK`.
- Include `x-default` for the language picker / fallback page.
- Declare in HTML `<head>`, HTTP headers, OR sitemap — **pick one source of truth**, not three.

Example HTML `<head>`:
```html
<link rel="alternate" hreflang="en" href="https://example.com/en/page" />
<link rel="alternate" hreflang="fr" href="https://example.com/fr/page" />
<link rel="alternate" hreflang="es" href="https://example.com/es/page" />
<link rel="alternate" hreflang="x-default" href="https://example.com/page" />
```

---

## Localization (not translation)

- Translate content; **localize** examples, currencies, dates, units, idioms.
- Machine translation accuracy for SEO keywords sits at 60–70 %. Native review required.
- Local backlinks lift the local variant. Don't expect `.com/fr/` to rank in France without French-language references.

---

## Validation cadence

- Run hreflang validator monthly (Merkle, Sitebulb, Ahrefs).
- Search Console → International Targeting report quarterly.
- 75 % of international sites have hreflang errors that fragment rankings across regions — assume yours has some until proven otherwise.

---

## Common pitfalls

- Hreflang on a non-canonical URL → ignored.
- Different canonical between language variants pointing to a single "master" page → defeats the whole setup.
- Self-reference missing on the first deployed variant — symmetry breaks.
- Invalid ISO codes (`en-UK` instead of `en-GB`; `gb` instead of `en-GB`).
- Hreflang declared in three places with contradictions.
- Translating link anchor text but forgetting to swap the URL to the matching variant.

---

## Backlink portability

Backlinks to any hreflang variant benefit all variants in the cluster through consolidated signals. You do NOT need to build links to each language version separately — links to your main domain support all regional versions. Focus link-building on the strongest variant; the rest get lifted.
