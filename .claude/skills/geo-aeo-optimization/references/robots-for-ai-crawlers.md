# robots.txt for AI crawlers + `llms.txt`

Decide explicitly per crawler whether you want it. Default for a public marketing site = **allow all retrievers; opt out of training-only bots** if you don't want your content in next year's model weights.

---

## Retrievers (citation engines — usually allow)

| Crawler | User-agent | Engine |
|---|---|---|
| OpenAI Search | `OAI-SearchBot` | ChatGPT Search citations |
| OpenAI on-demand fetch | `ChatGPT-User` | ChatGPT fetching a URL the user pasted |
| Perplexity retriever | `PerplexityBot` | Perplexity citations |
| Anthropic retriever | `ClaudeBot` | Claude on-demand retrieval |
| Google AI retriever | `Google-Extended` | Google AI Overviews + Gemini grounding |
| You.com | `YouBot` | You.com citations |

**Allowing these is how you become citable.** Blocking them = opting out of AI search.

---

## Training-only bots (allow / disallow is your call)

| Crawler | User-agent |
|---|---|
| OpenAI training | `GPTBot` |
| Common Crawl | `CCBot` |
| Anthropic training | `anthropic-ai` |
| Meta AI training | `FacebookBot`, `meta-externalagent` |

If you want to opt out of training while staying in retrieval, **disallow training-only bots but allow retrieval bots**. They're separate user-agents. Many publishers conflated them in 2024–2025 and disappeared from AI citations as a consequence.

See `templates/robots-txt-with-ai-bots.txt` for the ready-to-paste configuration.

---

## `llms.txt` — emerging convention

`llms.txt` (proposed by Jeremy Howard, gaining adoption) is a Markdown file at site root that gives LLMs a curated, summarized index of the site.

### When to ship `llms.txt`
- **Documentation sites, API references, knowledge bases** — high ROI.
- **Marketing sites with clear product positioning** — moderate ROI.
- **Generic blogs** — low ROI; the regular sitemap suffices.

### What goes in
- One short Markdown file at `/llms.txt`:
  - Site title + 1–2-line description.
  - Sections (`## Docs`, `## API`, `## Blog`) with bullet lists of canonical URLs + 1-line descriptions.
- Optionally `/llms-full.txt` — the same but with full content inlined, for ingestion in one round-trip.

See `templates/llms-txt-example.md` for a skeleton.

---

## Other emerging signals

- **`ai.txt`** (proposed) — separate file from robots.txt explicitly governing AI use. Not yet broadly adopted; monitor.
- **C2PA content credentials** — provenance metadata in images / video. Increasingly relevant for trust signals.
- **Per-page meta tags** like `<meta name="robots" content="noai, noimageai">` (DeviantArt convention) — limited adoption; don't rely on as primary lever.

---

## Common pitfalls

- Default-blocking everything because "AI bots are scraping us". You blocked your own citation pipeline.
- Allowing only Googlebot. ChatGPT Search, Perplexity, Claude all skipped.
- Inconsistent policy: robots.txt blocks `GPTBot` but you posted the same content to a public Substack/Medium that doesn't. The training set still got the content; you only blocked the citation engine.
- Forgetting that `Disallow: /` for a retrieval bot means **your brand cannot be cited** by that engine for any query. Total invisibility.
