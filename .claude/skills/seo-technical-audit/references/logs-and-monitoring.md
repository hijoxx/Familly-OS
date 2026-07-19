# Bot Log Analysis & Continuous Monitoring

Read when traffic is flat despite shipping content, or when standing up ongoing SEO monitoring.

---

## Bot log analysis (advanced)

Pull server logs filtered to known bot user-agents (Googlebot variants, Bingbot, AI bots) and check:

### What to look for

- **Crawl frequency per template** — homepage daily, category weekly, deep article monthly is healthy. A drop signals Google de-prioritized the section.
- **Status code distribution per bot** — 200s should dominate. > 10 % 4xx/5xx means crawl waste.
- **Bot-only URLs** — pages crawled by Googlebot that no user ever hits. Often parameter explosions or orphaned templates.
- **First-crawl latency for new URLs** — from publish to first Googlebot hit. Anything over 7 days = discoverability problem.

### Bot user-agents worth tracking

| Engine | User-agent fragments |
|---|---|
| Google search | `Googlebot`, `Googlebot-Image`, `Googlebot-Video`, `Mediapartners-Google` |
| Google AI grounding | `Google-Extended` |
| Bing | `bingbot` |
| OpenAI search | `OAI-SearchBot` |
| OpenAI on-demand fetch | `ChatGPT-User` |
| OpenAI training (opt-out target) | `GPTBot` |
| Perplexity | `PerplexityBot` |
| Anthropic retrieval | `ClaudeBot` |
| Anthropic training | `anthropic-ai` |
| Common Crawl | `CCBot` |

---

## Continuous monitoring playbook

| Metric | Cadence | Source | Alarm threshold |
|---|---|---|---|
| Indexed pages (Coverage report) | Weekly | Search Console | ± 10 % week-over-week |
| Core Web Vitals p75 (LCP, INP, CLS) | Weekly | Search Console + CrUX | LCP > 2.5 s, INP > 200 ms, CLS > 0.1 |
| Rich result errors | Weekly | Search Console Enhancements | Any new errors |
| Sitemap submission errors | Daily | Search Console | Any |
| 4xx/5xx in bot logs | Daily | Server logs | > 1 % of bot hits |
| Hreflang errors | Monthly | Merkle hreflang validator | Any |
| Crawl frequency per template | Monthly | Server logs | > 50 % drop month-over-month |
| Average position (top 50 queries) | Weekly | Search Console | ± 3 positions on revenue queries |

Wire alerts into the same channel as production incidents. SEO regressions are production regressions with a delayed feedback loop, which is exactly why they need to be surfaced fast.

---

## Audit frequency

- **Full technical audit**: quarterly.
- **Targeted re-audit**: after every significant deployment (route change, template refactor, framework upgrade).
- **Monthly check** of Core Web Vitals, Coverage, Crawl stats — even when nothing shipped.
