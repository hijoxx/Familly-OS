# Content Refresh Cadence

Content decays. The shape depends on the niche, but the rule generalizes.

---

## The cadence

| Age since publish | What to do |
|---|---|
| **0–6 months** | Monitor CTR, position, engagement. Refine title / meta if CTR underperforms. No body rewrite yet — let it find its footing. |
| **6–12 months** | If position 11–20 (a "striker"), expand the content: new H2 sections covering People-Also-Ask, fresh stats, updated screenshots. Bump `dateModified` truthfully. |
| **12 months** | Refresh top 20 % of traffic-driving pages. Update stats, examples, screenshots; add new People-Also-Ask sections; re-check internal linking; bump `dateModified`. |
| **24 months** | Re-evaluate the whole cluster. Merge near-duplicates, retire dead pages (410 or merge), refresh the pillar entirely. |

---

## Time-sensitive content

News, "best X in YEAR" listicles, annual statistics roundups, regulatory summaries — refresh aggressively, often quarterly. The whole point of the page is being current.

If a "best X in 2025" page is now in 2026, you have two options:
- **Refresh in place** and update the slug → `/best-x-2026/`, 301 the old slug.
- **Refresh in place** and keep an evergreen slug `/best-x/` (preferred — no redirect maintenance).

Don't ship a new page and orphan the old one.

---

## Refresh > new write

Refreshing existing high-performers consistently outperforms writing equivalent new content. Most teams under-invest here.

A page already ranking position 11–20 with backlinks, internal links, and engagement signals is closer to position 1 than a brand-new page is to position 50. Spend the editorial hour on the existing winner.

---

## What "refresh" actually means

Bumping a date is not a refresh.

A real refresh is:
- ≥ 200 new words of substantive content (new section, new data, new example).
- Updated stats with new dates and new sources.
- Updated screenshots if product UI shipped.
- New internal links to cluster pages shipped since.
- Reviewed for accuracy by someone who knows the topic.
- `dateModified` truthfully bumped.

A token "Last updated: 2026-05-15" badge on otherwise unchanged content is detected by version-comparing crawlers and ignored.

---

## Tracking

For each cluster, maintain a refresh log: URL, last-refreshed date, next-refresh due date. Quarterly review pulls everything overdue.
