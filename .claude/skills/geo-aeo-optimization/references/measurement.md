# Measuring GEO / AEO

Standard analytics under-count LLM traffic because ChatGPT / Perplexity / Claude often strip referrer or send opaque referrers, and citations don't always produce a click.

---

## What to track

### Referrer analytics
Filter sessions for known LLM hosts:
- `chatgpt.com`
- `perplexity.ai`
- `gemini.google.com`
- `claude.ai`
- `you.com`
- `copilot.microsoft.com`

Track sessions, pages-per-session, conversion rate per source. **Expect lower volume than organic search but significantly higher conversion rate.**

### Brand-mention monitoring
- Brand24, Talkwalker, or a hand-rolled scrape of `site:reddit.com [brand]` + Google AI Overviews for branded queries.
- Track new mentions weekly.

### AI visibility tools (third-party)
- Profound
- Otterly
- Ahrefs Brand Radar
- Semrush AI Visibility
- scrunch.com

Each pulls citation rates across engines for a tracked query list. Pick one; measure consistently.

### Citation share of voice
For your top 20 target queries × 4–5 engines: how often does your brand appear in the answer / sources? Trend it monthly.

---

## What to report

- Top 20 target queries × 4–5 engines × cited / not-cited matrix.
- Trend over time. Lift from each shipped change typically shows within 2–6 weeks (engines re-crawl + re-embed).
- Conversion rate of LLM-referred traffic vs. organic vs. paid — usually a clear story for the CFO.

---

## Sample dashboard

```
GEO Citation Scorecard — Month X

Top 20 commercial queries × engines (cited = ✓)
                              | AIO | ChatGPT | Perplexity | Claude | Gemini |
-----------------------------|-----|---------|------------|--------|--------|
how to release indie music   |  ✓  |    ✓    |     ✓      |   —    |   ✓    |
spotify pre-save campaign    |  —  |    ✓    |     —      |   —    |   —    |
musician profile setup       |  ✓  |    ✓    |     ✓      |   ✓    |   ✓    |
…

Share of voice (FamilyOs vs. closest 3 competitors), top 20 queries:
  FamilyOs: 11/20 cited (55%)  ↑ from 8/20 last month
  Competitor A: 14/20
  Competitor B: 6/20

LLM-referred traffic (rolling 28d):
  Sessions: 3,420 (+18% MoM)
  Conv rate to signup: 4.2% (vs 1.8% organic search)
```

---

## Common pitfalls

- Reporting "AI search impressions" using made-up numbers. There's no impression data from LLM engines — only citation presence and downstream clicks.
- Only tracking ChatGPT. Perplexity, Claude, Gemini, AI Overviews all matter.
- Counting LLM clicks as "organic search" in analytics. Misclassifies the channel and hides the lift.
- Setting "be cited everywhere" as the goal. Realistic target: cited on majority of own-brand queries; cited on 25–50 % of high-intent commercial queries.
