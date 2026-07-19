# Keyword Research — Intent-First Methodology

In 2026, ~60 % of Google searches end in zero clicks and ~92 % are long-tail. Chasing high-volume head terms with mismatched intent yields no traffic OR traffic that converts to nothing.

---

## The four intents

| Intent | Query signal | What ranks | Build for |
|---|---|---|---|
| **Informational** | "what is", "how to", "guide", "tutorial" | Articles, videos, AI Overviews, featured snippets | Top-of-funnel content, trust |
| **Navigational** | Brand name + qualifier | Brand homepage / specific page | Brand SERP control |
| **Commercial** | "best", "vs", "review", "alternatives to" | Listicles, comparison tables, review pages | Mid-funnel + product positioning |
| **Transactional** | "buy", "pricing", "sign up", "download" | Product / pricing / landing pages | Bottom-funnel — direct revenue |

**A page targets one intent.** A page that tries to be both an explainer AND a pricing page is mediocre at both.

---

## Research workflow

1. **Seed terms** from product, support tickets, sales conversations, competitor headlines, Reddit / niche forums.
2. **Expand** with Ahrefs / Semrush / Google Keyword Planner / Answer The Public.
3. **Classify each candidate** by intent. Drop intents you can't satisfy.
4. **Score each:**
   - Volume (sanity check — even 50 searches/month on a buyer query is gold).
   - Keyword Difficulty / SERP competition.
   - Business value (1–5: irrelevant → core ICP).
   - SERP type (AI Overview? Featured snippet? Local pack? People Also Ask?).
5. **Cluster** synonymous queries into a single target page. Don't publish three pages for "musician profile setup" / "create artist profile" / "how to set up artist account".

---

## SERP analysis (do this BEFORE writing)

For every target keyword, manually scan the top-10 SERP and answer:

- What page types rank? (Articles? Listings? Tools? Videos?) Match the format or beat it.
- Does an AI Overview appear? If yes, the page is a citation candidate — see `geo-aeo-optimization`.
- Featured snippet present? If yes, structure for it:
  - **Paragraph snippet** — 40–55 word direct answer in a `<p>` near the H1.
  - **List snippet** — clean ordered/unordered list with parallel item structure.
  - **Table snippet** — clean `<table>` with header row.
- People Also Ask boxes? Each PAA is a sub-section (H2 + answer) to include.
- Local pack triggered? If yes and you have a local offering, prioritize `LocalBusiness` schema and Google Business Profile.

---

## The "answer the query in one screen" test

Open the SERP for your target keyword. Squint. Is there a 1–2 sentence answer visible above the fold on the top-ranking pages? If yes, that's what Google rewards. Build for it.

---

## Common pitfalls

- Targeting a "10k volume" head term when the SERP is dominated by Wikipedia, YouTube and a 20-year-old domain. Pick the long-tail variant.
- Two pages targeting the same intent + query → cannibalization. Audit with `site:example.com "<target query>"` before briefing a new piece.
- Ignoring zero-click signals. If the SERP answers the query inline (definition, conversion, calculator), you may still write the page but you ship the answer block at the top so you're the cited source rather than the click destination.
