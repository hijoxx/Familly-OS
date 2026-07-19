# Topical Authority — Pillar + Cluster Architecture

A site with 20 well-linked articles on one topic consistently outranks a site with one 5,000-word monolith on the same topic. Authority is evaluated **per cluster**, not per domain.

---

## Architecture

```
PILLAR (the topic page)
  ├── Cluster page 1 — sub-topic
  ├── Cluster page 2 — sub-topic
  ├── Cluster page 3 — sub-topic
  └── ...
```

- **Pillar**: 2,500–5,000 words covering the topic at a high level. Targets the broad keyword. Links **down** to every cluster page.
- **Cluster pages**: 800–2,500 words each, targeting a specific long-tail sub-question. Each links **up** to the pillar AND **sideways** to 2–3 sibling cluster pages where natural.
- **Anchor text** to the pillar uses the pillar's target query (or close variant) consistently across all clusters.
- **One pillar per topic per language.** No competing pillars; that splits authority and triggers internal cannibalization.

---

## Sizing the cluster

- **Minimum viable cluster**: 1 pillar + 5–8 cluster pages.
- **Mature cluster**: 1 pillar + 15–30 cluster pages.
- **Cadence**: 1–2 cluster pages / week, sustained ≥ 6 months. Burst-publish-then-silent underperforms steady-publish every time.

---

## Internal linking discipline

- Every cluster page links **up** to the pillar with anchor text containing the pillar's target keyword.
- Every pillar links **down** to every cluster page it covers.
- Where two cluster pages cover overlapping sub-topics, cross-link them.
- Run an internal-link audit when shipping a cluster page: any orphan cluster page is a finding.

---

## Cannibalization

- Two pages targeting the same intent + keyword = cannibalization. Google can't pick. Both underrank.
- Audit with `site:example.com "<target query>"` — if two pages return, consolidate (301 the weaker one to the stronger, or merge content).
- Also watch for cross-cluster cannibalization: same query targeted by a blog cluster AND a product page. Decide which intent the query actually has and let one page own it.

---

## Cluster mapping

Use the `templates/cluster-map.md` skeleton to plan a cluster before writing any of it. The map locks pillar URL, the cluster URLs and their target queries, the cross-link map, and the cadence.

---

## Common pitfalls

- Pillar with no clusters yet — just a long article. That's not a pillar; it's a long blog post.
- Cluster pages linking up with random anchor text ("read more here") instead of the pillar's keyword. Wastes the anchor signal.
- Refreshing the pillar without revisiting the clusters. The pillar's expanded scope means new cluster topics to seed.
- Trying to maintain 5 parallel clusters with one author. Pick 1–2 clusters per writer; rotate quarterly.
