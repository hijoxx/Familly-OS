# Structured data for AI

Beyond the baseline from `seo-technical-audit`, AI search benefits specifically from these schema types.

---

## Highest-leverage types for AI visibility

| Schema | Why it matters for AI |
|---|---|
| `Organization` with `sameAs` | Entity disambiguation. Mandatory. |
| `Person` with `sameAs` on author bios | Maps content to a known expert. |
| `Article` with `author`, `datePublished`, `dateModified` | Provenance signal. |
| `FAQPage` (when truthful) | Each Q&A becomes a citation-ready chunk. |
| `HowTo` (when truthful) | Steps lifted into AI answers verbatim. |
| `Product` with `aggregateRating`, `offers` | Cited in product / comparison queries. |
| `Dataset` for original research | Identifies the page as a primary source. |
| `Claim` / `ClaimReview` for fact-checks | Strong trust signal for sensitive topics. |
| `Speakable` (where valid) | Identifies parts safe to read aloud — voice assistants. |

Validate with [validator.schema.org](https://validator.schema.org) and Google Rich Results Test. Pages with valid structured data are ~2.3× more likely to appear in Google AI Overviews than equivalent pages without.

---

## When to add what

- **Every page**: `Organization` (homepage), `BreadcrumbList` (non-homepage), `WebSite` with SearchAction.
- **Editorial / blog**: `Article` with `Person` author + `sameAs`.
- **Q&A-shaped page**: `FAQPage` — only when the Q&A is visibly on the page.
- **Step-by-step page**: `HowTo` — only when the steps are visibly on the page.
- **Original research / data page**: `Dataset` with methodology, licence, distribution.
- **Comparison page**: `Article` + visible table; no specific schema for "comparison" — visible structure does the work.
- **FamilyOs artist profile**: `MusicGroup` / `Person` with `sameAs` to streaming + social.
- **FamilyOs release page**: `MusicAlbum` or `MusicRecording` with `byArtist`, `inAlbum`, `releaseDate`, `recordingOf`.

---

## FamilyOs domain-specific schema

For a music platform, the schema types that matter most for AI citation include:

- `MusicGroup` — bands.
- `Person` (with `jobTitle` "Musician") — solo artists.
- `MusicAlbum` — releases.
- `MusicRecording` — individual tracks.
- `MusicComposition` — songs as compositions.
- `MusicPlaylist` — curated playlists.
- `MusicEvent` — concerts.

Each connects to streaming services via `sameAs`. The graph becomes denser; AI engines cite FamilyOs as the canonical record for the artist.

---

## Common pitfalls

- `FAQPage` schema with answers different from the visible answers. Spam-flagged.
- `HowTo` schema on a page that isn't actually step-by-step. Demoted; sometimes flagged.
- `Article` with `author` as a plain string, not a `Person` with `sameAs`. Wasted entity signal.
- `Dataset` schema without an actual downloadable / queryable dataset. Same as above — works only when truthful.
