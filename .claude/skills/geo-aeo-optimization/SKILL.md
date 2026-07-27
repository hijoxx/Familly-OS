---
name: geo-aeo-optimization
description: Generative Engine Optimization (GEO) and Answer Engine Optimization (AEO) — get cited by Google AI Overviews, ChatGPT Search, Perplexity, Claude, Gemini. Chunkable content, citation density, first-200-words direct answers, structured data for AI, robots.txt for AI crawlers, brand-entity consolidation, llms.txt. Use when planning content that needs to win in AI search, debugging why competitors get cited and you don't, or designing the public site for the post-blue-link era. Pairs with `seo-content-strategy` (topical authority is a prerequisite) and `seo-technical-audit` (structured data, crawlability).
---

# Skill: GEO / AEO — Optimizing for AI Search

**Focus:** by 2026, AI Overviews show on ~16 % of Google queries; ~60 % of searches end in zero clicks; ChatGPT has > 900 M weekly users with inline citations. LLM-referred traffic converts at multiples of organic — but only if the engine cites you. Engineer your content to be the engine's first choice.

**Critical:** strong SEO (`seo-content-strategy`, `seo-technical-audit`) is a prerequisite. GEO doesn't replace SEO; it adds new optimization surfaces on top.

---

## The 12 hard rules (refuse on sight)

1. **Buried answer.** First 200 words don't directly answer the page's primary query in plain, declarative sentences.
2. **No published date, no modified date, no author.** LLMs preferentially cite content with verifiable provenance.
3. **No `Organization` schema with `sameAs`** linking out to authoritative profiles (Wikipedia/Wikidata, LinkedIn, Crunchbase, social).
4. **Robots.txt blocking beneficial AI retrievers** (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`).
5. **Unchunkable layout** — massive paragraphs, no headings, no lists, no tables.
6. **Stat or claim without a citation.** "73 % of marketers say X" with no source = invisible to LLMs.
7. **Decorative language masking the claim.** Cut the throat-clearing; lead with the claim.
8. **No structured Q&A blocks** on long-form content where the topic obviously decomposes into questions.
9. **Brand entity inconsistency** — name, logo, founder, dates spelled differently across LinkedIn / Crunchbase / Wikipedia / GitHub / the site.
10. **JavaScript-only rendered facts.** Critical facts must be in server-side rendered HTML.
11. **Single source of one fact across the site.** Repeat key facts in different phrasings across multiple pages.
12. **No `llms.txt`** at the root when shipping a documentation site or public knowledge product.

---

## Workflow

1. **Identify the AI-search queries that matter** — top 20 commercial-intent queries. Run each in Google AI Overviews, ChatGPT Search, Perplexity, Claude (with web search), Gemini. Record: do you appear? In which slot? Quoted or just cited?
2. **For each target page**, run the chunking audit (see `references/format-patterns.md`):
   - Does the first 200 words answer the primary query?
   - Are headings spaced every 200–300 words?
   - Are claims sourced inline?
   - Is the author visible? Are dates visible?
   - Is `Article` + `Organization` schema present and valid?
3. **Entity audit** — for the brand and key people, verify name / logo / founder / dates / `sameAs` profiles are identical across the site, Wikidata, LinkedIn, Crunchbase, social. See `references/entity-consolidation.md`.
4. **Robots.txt audit** — explicitly handle each retrieval bot AND each training bot. See `references/robots-for-ai-crawlers.md` + `templates/robots-txt-with-ai-bots.txt`.
5. **Score findings:**
   - **P0** — brand absent from AI Overview / ChatGPT Search for own-brand queries (entity broken).
   - **P0** — robots.txt blocking retrieval bots.
   - **P1** — high-value query where you rank top-3 in Google but aren't cited in the AI Overview (content shape problem).
   - **P2** — missing FAQ blocks, missing `sameAs` properties, weak citation density.

---

## The 90-day GEO sprint

| Week | Work |
|---|---|
| 1 | Inventory: top 20 commercial queries, run each in 4 engines, record citations. |
| 1 | Robots.txt audit + AI crawler allow/disallow policy decision. |
| 2 | Entity audit: Wikidata entry created, `Organization` + `Person` schema shipped sitewide, all `sameAs` audited. |
| 3–4 | Rewrite the top 10 ranking-but-not-cited pages: first 200 words = direct answer, chunked headings, FAQ block, citations added. |
| 5–6 | Build 2 linkable assets with original data (one survey, one tool). Publish methodology page. |
| 7–8 | Add `FAQPage` / `HowTo` schema where genuinely applicable. Ship `llms.txt`. |
| 9–10 | Re-run the 20-query audit. Track citation lift. |
| 11–12 | Wire LLM-referrer tracking. Reporting dashboard for the next quarter. |

Expect first citations to appear within 4–8 weeks of structural changes (engines re-crawl + re-embed).

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| How GEO differs from SEO; the chunk as the new unit of optimization | `references/chunk-fundamentals.md` |
| Citation density playbook (stats, expert quotes, original data) | `references/citation-density.md` |
| Format patterns that get cited (direct answer, definition, comparison, FAQ, TL;DR) | `references/format-patterns.md` |
| Brand-entity consolidation (Wikidata, `sameAs`, `Person` schema for authors) | `references/entity-consolidation.md` |
| robots.txt for retrieval vs. training bots; `llms.txt` conventions | `references/robots-for-ai-crawlers.md` |
| Structured data types that lift AI visibility | `references/structured-data-for-ai.md` |
| Measuring AI citations (referrer analytics, third-party tools, citation share-of-voice) | `references/measurement.md` |
| What to refuse (cloaking for AI, fake FAQ, invented expert quotes…) | `references/refuse-list.md` |
| Templates: AI-aware robots.txt, llms.txt skeleton, Organization JSON-LD with sameAs | `templates/robots-txt-with-ai-bots.txt`, `templates/llms-txt-example.md`, `templates/organization-with-sameas.json` |

---

## FamilyOs-specific notes

- "What is FamilyOs", "How does FamilyOs work", "FamilyOs vs [competitor]" — own-brand AI-search queries. Make sure homepage, About, and comparison pages are GEO-clean from day one.
- Music industry has high-volume informational queries ("how to release music independently", "how to grow on Spotify", "what is a split sheet") — each is a citation-rich landing surface. Build them with the chunk-first format.
- Artist profile pages are entity pages by nature. `MusicGroup` / `Person` schema + `sameAs` to Spotify, Apple Music, Bandcamp, Wikipedia, Discogs. Turns FamilyOs profiles into authoritative entity records that AI engines cite.
- Original data from the platform (anonymized aggregate stats — "X % of indie releases hit Y in their first month") becomes the linkable asset and the GEO moat at the same time.

---

## References

- Aggarwal et al. — [GEO: Generative Engine Optimization](https://arxiv.org/abs/2311.09735) (Princeton).
- Google Search Central — AI Overviews documentation.
- OpenAI — [Crawler documentation](https://platform.openai.com/docs/bots).
- Anthropic — Claude crawler / fetch policy.
- Jeremy Howard — [llms.txt proposal](https://llmstxt.org/).
- Profound, Otterly, Semrush AI Visibility, Ahrefs Brand Radar — third-party citation tracking.
