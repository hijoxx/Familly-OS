# Transferable patterns from competitive analytics

The esports / sports analytics community has spent years iterating on how to visualize multi-dimensional performance data. Steal the patterns; leave the chartjunk.

---

## Per-unit normalization (LoL DPM, soccer "per 90")

**Pattern.** Don't show raw totals when the denominator (time, sessions, requests) varies. Damage / minute makes a 20-min and a 50-min LoL game comparable; goals / 90 makes a sub-appearance and a starter comparable.

**Lift.** Whenever the denominator varies widely between rows, normalize. "Errors per 1 k requests" beats "errors" when traffic is uneven; "conversions per session" beats "conversions" across cohorts of different sizes.

**Pitfall.** Tiny denominators explode the rate (1 goal in 2 minutes = absurd per-90). Always show the denominator alongside the rate, or apply a minimum-sample filter.

---

## Percentile bars vs raw values (StatsBomb radars, MLB Baseball Savant)

**Pattern.** Raw stats are illegible to anyone without domain context. "92nd percentile passing accuracy" is universally readable.

**Lift.** For any KPI tile, surface the **percentile** (or z-score) against a defined peer cohort — not just the raw number. Pair them: `12.3s — 88th percentile`. Choose the cohort carefully (midfielders vs midfielders, tier-1 support vs tier-1 support).

**Pitfall.** Percentiles compress the tails — 99th and 99.9th look identical but represent huge gaps. Use z-scores when the tail matters. **State the peer cohort explicitly on the chart.**

---

## Comparison to a baseline (StatsBomb "vs role average", Leetify "vs expected")

**Pattern.** Absolute values invite the question *"is that good?"*. Showing a baseline answers it visually.

**Lift.** Every KPI tile should carry a comparator: same metric, last period; same metric, peer average; same metric, target. Use a faint reference line or shaded band for "expected range" and a solid mark for "actual" — this is the bullet-chart idea generalized.

---

## Radar / pizza charts — narrow use case only

**Pattern.** Used heavily for player profiles (StatsBomb, Opta, Mobalytics). Compresses 6–12 metrics into a shape humans can pattern-match.

**Lift.** For **executive summary cards** of a multi-dimensional entity (a customer, an employee, a SKU), a radar gives an at-a-glance *shape* — if you accept it as a shape comparator, not a precise readout.

**Critical pitfalls** (why hard rule #11 exists):
- Encodes by angle and area — bottom of Cleveland-McGill.
- Axis order is arbitrary; reorder and the shape changes dramatically.
- Filled area scales with the *square* of values, exaggerating differences.
- Trade-offs are unreadable.

**Rule.** Default to **horizontal percentile bars** for analytical comparison. Reserve radar/pizza for shape recognition / marketing cards, and only when:
- All axes are normalized to the same 0–100 / percentile scale, AND
- ≤ 8 axes, AND
- Paired with the underlying percentile bars or table.

---

## Scatter for two-stat trade-offs (LoL DPM vs gold-share, xG vs xA)

**Pattern.** Captures the relationship between two metrics and surfaces outliers. Quadrant labels ("efficient farmers", "high-risk carries") let viewers classify entities.

**Lift.** Anywhere two metrics interact (cost vs conversion, latency vs throughput, support tickets vs CSAT), scatter beats two bars. Add quadrant lines at the medians, label outliers (not every point), consider an "expected" diagonal so deviations pop.

**Pitfall.** Unlabeled scatter is useless. Don't scatter two highly correlated stats — you'll just draw a diagonal.

---

## Timeline + event annotations (the LoL gold-diff / xG-race recipe)

A readable competitive-style timeline has **all** of these:

1. **Single primary series** (or two opposed teams as mirror), not five overlapping lines.
2. **Shade zones** where one side is ahead — converts a wiggling line into a clear ahead/behind story (LoL gold-diff shades above / below zero).
3. **Event markers as glyphs on the line** with short labels (icon + minute). Major events only; suppress noise.
4. **Smoothing** for noisy series (rolling mean), but show the raw faintly underneath.
5. **Reference baseline** at zero / 50 % / expected so the eye has an anchor.
6. **Constrain the x-axis** to the actual event window. Don't pad.

**Lift.** Incident timelines (deploys / alerts as markers), sales pipelines over a quarter (campaigns as markers), patient vitals (medication events as markers), build pipelines.

**Pitfalls** (why timelines fail in practice):
- More than ~3 series → spaghetti.
- Markers overlap when events cluster → vertical jitter or stacked annotation rows.
- Smoothing hides spikes → always offer the raw underneath.
- Double-encoding (color + line style for the same dimension) → pick one.

---

## Win probability / momentum curves (NFL, Leetify, cricket worm)

**Pattern.** Translates complex state into a single "who's winning right now?" curve. Cumulative swings = drama.

**Lift.** Compute a single 0–1 probability for "successful outcome" (deal close, churn, build pass) from many inputs and plot it over time. The *sum of absolute swings* is a good proxy for "how eventful was this period" — useful for surfacing interesting sessions out of many.

**Pitfall.** Requires a credible model. A bad win-probability curve is worse than none because it looks authoritative. Document the model; show confidence intervals if uncertain.

---

## 2D spatial heatmaps (pitch / map)

**Pattern.** Frequency-over-space is incomprehensible as a table but obvious as a 2D density.

**Lift.** Wherever data has a natural 2D backdrop (a UI screen for click heatmaps, a floor plan, a city map, a calendar grid), overlay density. Cap the color scale so a single outlier doesn't wash out the map.

**Pitfall.** Bandwidth / radius is editorial — too wide blurs everything red, too tight is noise. Show the backdrop clearly; the heatmap is a *layer*, not a replacement.

---

## Color-coded zones (ahead / behind, hot / cold)

**Pattern.** Gives a binary good/bad read before the viewer parses the numbers.

**Lift.** Diverging palette (red-white-blue, pink-grey-green) for metrics with a natural midpoint (above/below target, profit/loss). Sequential for metrics without (counts, durations). Never rainbow.

**Pitfall (the team-color clash).** Two red-jersey teams playing each other is unreadable. Use side-coded colors (home/away) instead of brand colors when there's a clash. Be colorblind-safe (orange/blue beats red/green).
