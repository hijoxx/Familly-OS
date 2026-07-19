# The chunk — the new unit of optimization

LLM retrievers split your page into chunks (typically 200–500 tokens), embed each, and pick the chunk(s) most similar to the user's query. The picked chunk's surrounding context is what the LLM cites.

---

## Why GEO is different from SEO

| Dimension | Traditional SEO | GEO / AEO |
|---|---|---|
| Goal | Rank in a list of blue links | Be cited inside a generated answer |
| Unit of optimization | The page | The chunk (paragraph / section) |
| Relevance signal | Whole-page TF-IDF, links, engagement | Vector similarity between chunk embedding and query embedding |
| Trust signal | Domain authority, backlinks, E-E-A-T | Same — PLUS citation density, structured data, entity consolidation |
| Format that wins | Whatever the SERP rewards | Declarative Q&A, lists, tables, definitions, stats with sources |
| First impression weight | Title + meta in the SERP | First 200 words of body |
| Content decay | Stable over months | Continuous — engines re-retrieve, re-embed |

**Critical:** strong traditional SEO is a prerequisite for GEO. Authority, links, schema, and technical health all feed citation probability.

---

## Chunk-friendly structure

- **Heading every 200–300 words.** Each heading is a chunk boundary.
- **One idea per paragraph.** 2–4 sentences.
- **Lists and tables** for enumerable content. Embedders love them; users love them; SERPs love them.
- **Definition pairs** (`<dt>` / `<dd>`, or bolded term + dash + definition) make the term–meaning relationship explicit.
- **Self-contained sections** — each `<h2>` block should make sense if read in isolation. Resist mid-section pronouns referring back.

---

## The first chunk is decisive

The chunk containing your H1 and first 200 words is the highest-weighted chunk for any query the page targets. It should:
- State what the page is about.
- Directly answer the primary query in plain sentences.
- Optionally include a one-paragraph "TL;DR" labeled as such.

---

## Self-contained chunks throughout

Inside the body, each `<h2>` block should:
- Repeat the entity / subject at least once (don't rely only on pronouns).
- Have ≥ 1 declarative statement that could stand alone as a citable claim.
- Reference its source if claim-based ("according to [Source]" with a link).

---

## Common pitfalls

- Multi-paragraph "intro" that paraphrases the title without answering anything.
- Heading every 800–1,200 words. Each chunk now contains 2–4 unrelated ideas; retrieval relevance drops.
- "See above" / "as we discussed earlier" references — break when the chunk is read out of context.
- One enormous unbroken section because "the topic doesn't decompose naturally". It does. Find the seams.
