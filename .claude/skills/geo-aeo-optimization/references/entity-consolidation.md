# Entity consolidation — make the knowledge graph see you

LLMs lean on knowledge-graph-like representations to disambiguate brands, people, products. A fuzzy entity is a non-cited entity.

---

## The canonical brand record

- **One canonical spelling** of brand, product, founder name. Audited everywhere it appears.
- **One logo**, one tagline, one founding year, one HQ city. Identical on the site, LinkedIn, Crunchbase, Wikipedia, app stores, GitHub org, X / Twitter bio.
- **`Organization` JSON-LD** on the homepage with:
  - `name`, `legalName` if different.
  - `url`, `logo`, `image`.
  - `sameAs`: array of authoritative profiles — Wikipedia, Wikidata, LinkedIn, Crunchbase, GitHub, Twitter/X, Instagram, official app store pages.
  - `foundingDate`, `founders` (each as a `Person` with `sameAs`).
  - `contactPoint` with type, email, areaServed.

See `templates/organization-with-sameas.json` for a ready-to-paste skeleton.

---

## The Wikipedia / Wikidata gravity

Wikipedia is ~48 % of ChatGPT's top-cited sources for factual questions. A Wikidata entry (lighter requirements than Wikipedia) is the minimum viable entity anchor.

- **Create a Wikidata entity** for the brand. Include `official website`, `logo`, `founder`, `founding date`, social profiles. Free, fast, durable.
- **Earn a Wikipedia article** only when notability criteria are genuinely met (independent press coverage in reliable sources). Don't fake it — articles failing notability get deleted and the deletion log itself becomes a citable-against signal.

---

## Personal entities (founders, lead authors)

Each gets:
- A `Person` schema on their bio page with `sameAs`.
- LinkedIn + a personal site or AboutMe-style profile.
- Bylines on every article they author, linked to the same author page.
- Speaking engagements, podcast appearances, journalist quotes consolidate the entity.

---

## Audit checklist

For each entity (brand + key people), confirm identical values across:

- [ ] Your own homepage / About page
- [ ] `Organization` / `Person` JSON-LD
- [ ] Wikidata entry
- [ ] Wikipedia (if applicable)
- [ ] LinkedIn (company page + key personal profiles)
- [ ] Crunchbase
- [ ] GitHub organization (if applicable)
- [ ] X / Twitter bio
- [ ] Instagram, Facebook, YouTube channel
- [ ] App store listings (iOS, Android)
- [ ] Industry directories (G2, Capterra, Producthunt, etc.)

A single inconsistency (founding year 2023 on LinkedIn vs 2024 on the site) keeps the entity fuzzy and lowers citation probability.

---

## Common pitfalls

- Two `Organization` JSON-LD blocks on the homepage with conflicting `name` (legal vs trading name).
- Founder name written "Jean Dupont" on the site and "Jean-Pierre Dupont" on Wikidata.
- LinkedIn company page abandoned with outdated logo and tagline. Pruned ranking surface.
- `sameAs` pointing to a parked / dormant social profile. Treat sameAs as a live-edge map.
