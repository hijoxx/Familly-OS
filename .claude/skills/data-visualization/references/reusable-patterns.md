# Reusable patterns to memorize

| Pattern | Use when | Why |
|---|---|---|
| **Sparkline row** | In-table KPI trend | Word-sized chart next to a number; Tufte |
| **Small multiples** | ≤ 16 facets, same axes | Best comparative pattern in existence |
| **Bullet chart** | KPI with target + qualitative bands | Replaces every gauge / speedometer |
| **Waterfall** | Start → +A → −B → end | Finance, conversion funnels, headcount |
| **Slope graph** | Two points in time across ≤ 20 categories | Better than grouped bars for "what changed" |
| **Strip / jittered dot plot** | n ≤ 200, shape matters | Every observation visible, no boxplot lies |
| **Ridgeline plot** | 5–30 groups, distribution shape matters | Stacked density curves |
| **Calendar heatmap** | Daily value over a year | Reveals weekday + seasonal patterns instantly |
| **Connected scatter** | Replaces dual-axis chart | x = metric A, y = metric B, line connects in time order |
| **Percentile-bar row** | Multi-stat profile of an entity | Honest alternative to radar |
| **Bullet + sparkline KPI card** | Dashboard tile | Current + target + recent trend in one tile |

## When to break out of a default

Each pattern earns its place against the default chart for the question. The defaults (in `chart-selection.md`) work 80 % of the time. Reach for these patterns when the default doesn't answer the question well — not for novelty.

## Anti-pattern reminders

- Gauge / speedometer: use bullet chart.
- Word cloud: use sorted horizontal bar.
- 3D anything: 2D it.
- Radar with raw values: percentile bars.
- Stacked area over time: line chart (unless part-to-whole is the question; then 100 %-stacked).
