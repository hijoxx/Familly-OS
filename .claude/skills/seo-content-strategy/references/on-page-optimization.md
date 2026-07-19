# On-Page Optimization

The page-level elements that signal what a page is about. Each plays a distinct role.

---

## Title tag

- **50–60 characters** (~600 px). Front-load the primary keyword.
- Make it a promise / outcome the searcher wants. "How to X" beats "X: Everything You Need to Know".
- Append brand at the end (` | Brand`) only on commercial / branded pages. On editorial pages, optional.
- Unique across the site. Never templated to "Untitled" or "Home".

---

## Meta description

- **140–155 characters.** Not a ranking factor — a CTR factor.
- Treat it as ad copy: state value, invite the click, match SERP context. Include the primary keyword once (Google bolds matched terms).
- Google may rewrite it from page content; that's fine, but always write a good one.

---

## URL slug

- Short, lowercase, hyphen-separated, ASCII.
- Match the primary keyword (`/seo-content-strategy/`) — not the H1 verbatim, not the full title tag.
- No dates (`/2026/05/post-name`) unless the content is genuinely time-bound.
- No parameters (`?id=42`) — use clean paths.

---

## Heading hierarchy

- Exactly one `<h1>`, matching the dominant intent.
- `<h2>` for primary sections. Each `<h2>` ideally answers a related sub-question (a People Also Ask candidate).
- `<h3>` and below for deeper structure. Don't skip levels (no `<h2>` directly to `<h4>`).
- Headings carry SEO value AND accessibility value AND chunkability for AI engines.

---

## Body

- **First 200 words = direct, declarative answer to the query.** AI engines and featured-snippet selection prioritize the opening.
- Average paragraph 2–3 sentences. Long paragraphs are unscannable and unchunkable.
- Use lists, tables, and definition pairs where the content format calls for it. Double as featured-snippet candidates and AI-citation chunks.
- Include the primary keyword in: title, H1, first 100 words, ≥ 1 H2, image alt where natural, URL slug. **Not more, not less.**
- Use synonyms and semantically related terms — NLP / topic modeling considers them; not keyword density. "Musician profile" + "artist page" + "creator account" can coexist on the same concept.

---

## Images

- Descriptive `alt` text for every image carrying meaning (decorative → empty alt). Alt is a ranking factor for image search AND an accessibility requirement.
- Compress (AVIF / WebP). Width + height attributes to prevent CLS.
- Image filename in kebab-case describing the content (`saint-emmanuel-cathedral-paris.webp`, not `IMG_4392.jpg`).

---

## Internal links inside the body

- 3–8 internal links per long-form article, with descriptive anchor text (never "click here", never the bare URL).
- Each link points to a logically related target (cluster sibling, pillar, related product page).
- Open in same tab unless target is a doc/PDF or strictly external utility.

---

## External links

- 2–5 outbound links to authoritative sources per long-form article. Reinforces trust — content with citations outranks content without.
- `rel="nofollow"` only for sponsored / UGC; don't sculpt internal PageRank with nofollow.

---

## Common pitfalls

- Title = H1 = slug, all identical. They have different jobs; differentiate.
- Stuffing the title to 70+ chars. Truncated portion wasted.
- Meta description identical to the first paragraph. Lazy; Google rewrites anyway.
- Three H1s "for SEO". Confuses the page model and accessibility.
- No alt text on the hero image. First image is often the LCP element AND the OpenGraph share image.
