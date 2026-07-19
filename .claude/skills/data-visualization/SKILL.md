---
name: data-visualization
description: Pragmatic, screen-friendly data visualization rules — chart-type selection, color, honest scales, dashboard layout, accessibility, plus transferable patterns from esports (LoL DPM) and sports analytics (football xG, radars). Use when designing any chart, dashboard, KPI tile, or report visual.
---

# Skill: Data Visualization

**Focus:** how to encode data so a human reads it correctly and quickly. Pairs with `data-analysis`, which covers the *answer*; this one covers the *picture*.

Distilled from Tufte, Cleveland & McGill, Stephen Few, Knaflic, Cairo, Shneiderman, plus the patterns that competitive-analytics communities (League of Legends, football, Counter-Strike, NBA) converged on after years of iteration.

---

## The 12 hard rules (refuse on sight)

1. **3D anything.** 3D pies, 3D bars, 3D anything — distorts area and hides values.
2. **Pie chart with > 3 slices.** Use a sorted horizontal bar chart.
3. **Dual y-axis line chart.** Invites spurious correlation. Use two stacked panels or rebased index lines.
4. **Rainbow / jet palette on continuous data.** No perceptual order, colorblind-hostile. Use Viridis or a single-hue ramp.
5. **Stacked bar with > 4 segments and no "Other" rollup.** Only the bottom segment has a common baseline.
6. **Single line chart with > 5 series.** Spaghetti. Use small multiples or highlight one series and gray the rest.
7. **Legend when direct labeling is feasible.** Put the label at the end of the line / on the bar.
8. **Truncated y-axis on a bar chart.** Bars encode by *length* — truncation lies.
9. **Red-yellow-green diverging palette.** Colorblind-hostile. Use Red-Blue or Pink-Green.
10. **Color as the *only* encoding** for an information channel. Always pair with shape, pattern, label, or position (WCAG 1.4.1).
11. **Radar / spider chart with non-normalized axes or > 8 dimensions.** Order-dependent shape, perceptually weak. Use horizontal percentile bars.
12. **Word cloud for analytical content.** Encodes by area, unsortable, long words win.

---

## Chart-from-question quick table

Pick the chart from the question you are asking. When uncertain, **a horizontal bar chart is almost always defensible.**

| Question | Default chart |
|---|---|
| Compare a value across categories | **Horizontal bar**, sorted by value |
| Trend over continuous time | **Line chart** |
| Trend over discrete time (months, quarters) | **Bar chart** (vertical) |
| Relationship between two numerics | **Scatter plot** |
| Distribution of one variable | **Histogram** / **strip / dot plot** |
| Distribution across many groups | **Box plot** / **ridgeline** |
| Part-to-whole, ≤ 4 parts | **Stacked bar** or donut |
| Part-to-whole, hierarchical | **Treemap** |
| 2D density | **Heatmap** or **hexbin** |
| Flows between states | **Sankey** |
| KPI with target | **Bullet chart** |
| Recent shape of a number, in-line | **Sparkline** in a table row |
| "What changed from A to B across N items" | **Slope graph** |
| Many small charts, one varying facet | **Small multiples** |

Detailed selection guide in `references/chart-selection.md`.

---

## Pre-flight checklist

Before shipping any chart, answer YES to all:

1. Does the chart title state the **finding**, not just the variable?
2. Is the chart type matched to the question?
3. Is the primary quantity encoded by **position or length** (not area or color)?
4. For bar charts: does the y-axis start at zero?
5. Is the color palette matched to the data type (categorical / sequential / diverging)?
6. Is the chart readable for the most common colorblind types (deuteranopia, protanopia)?
7. Are labels placed directly (no legend needed) where feasible?
8. If it's a time series with > 1 important moment, are events annotated inline?
9. If it shows a value, does it also show a comparator (vs prior, vs peer, vs target)?
10. Does the chart work in print (no info trapped in tooltips)?
11. Is the data-ink ratio reasonable (≤ 30 % non-data ink)?
12. Does it pass the 12 hard rules?

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| Chart selection details, Cleveland-McGill perception hierarchy | `references/chart-selection.md` |
| Color palettes (categorical / sequential / diverging) and honest scales | `references/color-and-scales.md` |
| Typography, hierarchy, layout, F/Z patterns | `references/typography-and-layout.md` |
| Dashboards (Shneiderman mantra, KPI cards, bullet charts) and interaction patterns | `references/dashboards-and-interaction.md` |
| Accessibility (WCAG POUR, alt text, keyboard, contrast) | `references/accessibility.md` |
| Transferable patterns from competitive analytics (esports + sports) | `references/competitive-analytics-patterns.md` |
| Reusable patterns to memorize (sparkline, small multiples, bullet, waterfall, slope graph…) | `references/reusable-patterns.md` |

---

## Authorities referenced

- **Tufte** — data-ink ratio, chartjunk, small multiples, sparklines.
- **Cleveland & McGill (1984)** — empirical perception hierarchy.
- **Stephen Few** — *Information Dashboard Design*; the bullet chart.
- **Knaflic** — *Storytelling with Data*; "where do the eyes go".
- **Cairo** — *The Truthful Art*.
- **Shneiderman** — "Overview first, zoom and filter, then details on demand".
- **Okabe & Ito** — colorblind-safe categorical palette.
- **ColorBrewer** — sequential / diverging palettes.
- **StatsBomb / Opta** — football radar + xG conventions.
- **WCAG 2.1** — accessibility (POUR).
