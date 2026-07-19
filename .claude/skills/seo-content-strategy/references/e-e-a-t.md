# E-E-A-T — Experience, Expertise, Authoritativeness, Trust

Not a ranking factor in the algorithmic sense. A **framework** Google's algorithms (and quality raters) use to interpret accuracy, credibility, and reputation signals. Trust is the most heavily weighted.

---

## Experience (first-hand evidence)

- The author has actually used the product / been to the place / done the thing.
- First-person voice when honest.
- Original photos / screenshots / data.
- Reviews and tutorials lacking experience signals are deprecated post helpful-content updates.

---

## Expertise (subject-matter depth)

- Visible author byline on every article.
- Author bio with credentials, links to other published work, `sameAs` social/professional profiles.
- For technical / scientific / legal / medical content: explicit credentials and references.

---

## Authoritativeness (recognition in the field)

- Citations from other authoritative sites in your space.
- Author mentions / interviews / quotes in industry publications.
- Wikipedia entry for the brand/author when notability is real — a strong entity anchor.

---

## Trust (the umbrella)

- HTTPS, clean technical SEO, no malware.
- Clear `About`, `Contact`, `Privacy`, `Terms` pages.
- Editorial corrections policy. Visible "last updated" dates. Sources cited.
- For commerce: visible refund/return policies, customer reviews, security badges.
- No deceptive UX (no fake countdown timers, no hidden recurring charges, no dark patterns).

---

## YMYL content (Your Money or Your Life)

Health, finance, legal, safety, civics, child welfare. **The bar is significantly higher.**

- Author MUST have visible credentials matching the topic.
- Reviewed by a credentialed second party (visible reviewer byline).
- Citations to authoritative primary sources (PubMed, regulators, peer-reviewed studies).
- Date-stamped, with a `reviewedOn` date in addition to `datePublished` / `dateModified`.
- Anonymous YMYL content is auto-throttled. Don't ship it.

---

## How E-E-A-T shows up in the page

| Signal | How to ship it |
|---|---|
| Author identity | Byline + bio + link to author page with `Person` schema and `sameAs` |
| First-hand experience | Screenshots, original data, "I tested X" first-person voice |
| Citations | Inline links to primary sources (peer-reviewed, regulators, established publications) |
| Editorial governance | "Edited by", "Fact-checked by", "Reviewed on" line on YMYL |
| Brand trust | Consistent `Organization` schema sitewide, clear About/Contact/Policy pages, visible reviews |

---

## Common pitfalls

- Generic AI-generated author bios that don't link anywhere. Worse than no bio.
- Author with credentials but no `Person` schema. Wasted signal.
- "Last updated" date bumped without changing anything. Detected; eroded trust.
- YMYL content with a marketing-team byline instead of a credentialed expert. Throttled.
