---
name: seo-content-strategy
description: SEO content strategy — intent-first keyword research, topical authority via pillar/cluster architecture, E-E-A-T signals, on-page optimization (title, meta, headings, internal linking), content refresh cadence, linkable assets. Use when planning a content program, briefing a writer, deciding what to publish next, or auditing why a page won't rank. Pairs with `seo-technical-audit` (plumbing) and `geo-aeo-optimization` (AI search citations).
---

# Skill: SEO Content Strategy

**Focus:** publish content that humans actually want to read AND that establishes your site as the authority on a topic — so Google ranks you, AI engines cite you, and visitors convert. Volume without intent is noise. Intent without authority is invisible.

---

## The 12 hard rules (refuse on sight)

1. **Choosing a keyword by volume alone, ignoring intent.** A 50k-volume term that resolves to a category your product can't satisfy is wasted effort.
2. **One H1 per page — never zero, never two.** Match the H1 to dominant intent.
3. **Thin content** (< 300 words) on a page meant to rank a non-trivial query.
4. **Keyword stuffing** — exact-match keyword in every paragraph.
5. **YMYL content** (health, finance, legal, safety) without a credentialed visible author.
6. **"Ultimate guide" without original data, examples, expert quotes, or a clear POV.**
7. **Topic cluster without internal linking to the pillar** using anchor text that names the pillar's target query.
8. **Publishing in bursts** (20 pages in two weeks, then six weeks silent).
9. **Updating a page substantively without bumping `dateModified`** — or bumping the date without changing anything material.
10. **Title tag identical to the H1 and to the URL slug.** Each plays a different role.
11. **Title tag > ~60 chars / meta description > ~155 chars.** Truncated in SERP = wasted.
12. **Different label for the same concept across pages.** Pick one, use it everywhere — for users AND entity consolidation.

---

## Workflow — how to run this skill

1. **Inventory existing content** — Search Console 90-day export of URLs + clicks + position + CTR.
2. **Tag each URL** with: cluster, intent, page type, primary keyword.
3. **Score each:**
   - **Winner** (top 10, on-intent) → refresh in 12 months.
   - **Striker** (positions 11–20, on-intent) → priority refresh / expansion **now**.
   - **Cannibal** (competing with sibling on same intent) → merge.
   - **Orphan** (no internal links in/out) → wire into the cluster or 410.
   - **Off-cluster** (no parent topic) → align with strategy or retire.
4. **Map intent gaps** — for each priority cluster, which intents have no page yet? Brief them.
5. **Schedule** — 1–2 cluster pages / week + 1 refresh / week, sustained ≥ 6 months.
6. **Report:**
   - **P0** — cannibalization, orphan pillar, no author on YMYL content.
   - **P1** — striker refresh, thin content on important page, missing schema.
   - **P2** — title/meta polish, anchor-text inconsistency, slug normalization.

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| Keyword research: intent-first methodology, SERP analysis, zero-click awareness | `references/keyword-research.md` |
| Pillar/cluster architecture, sizing, internal linking, cannibalization | `references/topical-authority.md` |
| E-E-A-T framework — Experience, Expertise, Authoritativeness, Trust; YMYL handling | `references/e-e-a-t.md` |
| On-page details: title, meta, slug, headings, images, internal/external links | `references/on-page-optimization.md` |
| Content refresh cadence (6mo / 12mo / 24mo playbooks) | `references/refresh-cadence.md` |
| Linkable assets — what earns links, what doesn't, how to promote | `references/linkable-assets.md` |
| What to refuse (AI-spun aggregator content, doorway pages, link buying, fake update badges) | `references/refuse-list.md` |
| Ready-to-paste content brief and cluster map templates | `templates/content-brief.md`, `templates/cluster-map.md` |

---

## FamilyOs-specific notes (creator / musician platform)

Promising clusters to seed:
- "How to grow as an independent musician" pillar → clusters on Spotify algorithms, TikTok music discovery, mailing lists, merch.
- "Set up your artist profile on FamilyOs" pillar → product-led cluster mixing onboarding + SEO intent.
- "Music industry data" linkable asset — FamilyOs's own anonymized usage stats become the citation source.
- Localized clusters per `fr`, `en`, `es` with **localized examples**, not machine-translated mirrors.

Each cluster has an owner (one person), a quarterly cadence target, and a refresh schedule. Without an owner, the cluster decays.

---

## References

- Google Search Central — [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).
- Google Quality Rater Guidelines (public PDF) — E-E-A-T sections.
- Backlinko, Ahrefs, Semrush — empirical studies on content and linking.
- Marie Haynes, Lily Ray, Aleyda Solís — practitioner blogs.
