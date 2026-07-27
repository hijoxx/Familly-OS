# Format patterns that get cited

The shapes LLMs reach for. Build pages out of these primitives.

---

## Direct answer + supporting context

```
## How long does it take to set up a musician profile on FamilyOs?

A standard FamilyOs musician profile takes about 8 minutes to set up: 2 minutes
for account creation, 3 minutes for artist details and links, and 3 minutes
for the first release upload.

Setup breaks into four steps:
1. Verify email …
2. …
```

The first paragraph answers the question. The list expands it. Both are citable units.

---

## Definition list / "What is X" pattern

```
**X (definition)** — A short, declarative sentence that names X, what category it
belongs to, and what makes it distinct.

X works by [mechanism, 1–2 sentences].

Common uses include [list].
```

The most-cited shape for "what is X" queries. Every concept you want associated with your brand should have this pattern on your site.

---

## Comparison / "X vs Y" pattern

Tables beat prose. Build a table that compares the two on 5–8 dimensions (price, features, audience, learning curve, ecosystem, etc.). LLMs lift tables verbatim into answers and credit the source.

```
| Dimension | Option A | Option B |
|---|---|---|
| Pricing | $9 / mo | $19 / mo |
| Free tier | Yes | No |
| Best for | Solo creators | Small teams |
| Integrations | 12 | 47 |
```

---

## FAQ blocks

End every long-form page with an FAQ section (3–7 questions). Use:
- `<h2>FAQ</h2>` → `<h3>` per question → answer in a `<p>` of ≤ 50 words.
- Mark up with `FAQPage` schema **only if** the questions and answers are visible on the page (else it's invisible-schema spam).

---

## TL;DR / Key takeaways block

A boxed summary at the top of a long article ("Key takeaways" with 3–5 bullets) is preferentially extracted by AI engines. Stripe and Vercel docs both use this pattern.

```
**Key takeaways**

- Independent releases gain 3× more first-week streams when paired with a pre-save campaign.
- Spotify editorial pitch lead time is 7 days; missing the window costs the placement.
- The first 28 days post-release dominate algorithmic discovery; budget promotion accordingly.
```

---

## Quotable assertion paragraphs

A short paragraph that makes one declarative claim with a source, suitable for verbatim citation:

```
Independent artists who plan a release as an 8-week campaign — not a single launch day —
see 2.5× the 90-day stream count of artists who treat release day as the campaign ([FamilyOs Music
Report 2026](URL)).
```

---

## Common pitfalls

- FAQ section with marketing-flavored questions ("Why is FamilyOs the best?"). Real user questions only.
- Comparison table inflated with one-sided weighting. LLMs detect bias and demote the source.
- TL;DR block that doesn't match the article body. Citation extracts the TL;DR; the divergence becomes a credibility problem.
