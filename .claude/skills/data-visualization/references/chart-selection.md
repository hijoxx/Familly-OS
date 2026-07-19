# Chart selection

Pick the chart from the question you are asking, not from what looks cool. When uncertain, **a horizontal bar chart is almost always defensible.**

## Full selection table

| Question | Default chart |
|---|---|
| Compare a value across categories | **Horizontal bar**, sorted by value |
| Trend over continuous time | **Line chart** |
| Trend over discrete time (months, quarters) | **Bar chart** (vertical) |
| Relationship between two numerics | **Scatter plot** |
| Distribution of one variable | **Histogram** (1 group) or **strip / dot plot** (n ≤ 200) |
| Distribution across many groups | **Box plot** (≥ 5 groups) or **ridgeline** (5–30 groups, shape matters) |
| Part-to-whole, ≤ 4 parts | **Stacked bar** or, only if 2 parts dominate, donut |
| Part-to-whole, hierarchical | **Treemap** |
| 2D density (a matrix of categories or a map) | **Heatmap** or **hexbin** |
| Flows between states | **Sankey**, ≤ 3 stages, ≤ 8 nodes per stage |
| KPI with target | **Bullet chart** (Stephen Few) |
| Recent shape of a number, in-line | **Sparkline** in a table row |
| "What changed from time A to time B across N items" | **Slope graph** (Tufte) |
| Many small charts, one varying facet | **Small multiples** (best comparative pattern that exists) |
| Daily value over a year | **Calendar heatmap** (GitHub-style) |

## Why pie is usually wrong

Slices encode angle + area — both at the bottom of Cleveland-McGill's perception hierarchy. Subjects in the 1984 study misread two-value pies they read accurately as bars.

## Why stacked bars deceive

Only the bottom segment shares a common baseline; upper segments float, so the eye must do arithmetic. With > 4 series, a stacked bar becomes a rainbow — switch to small multiples or 100%-stacked (if proportion is the question, not absolute).

## The Cleveland-McGill perception hierarchy

Empirically ranked from most to least accurate visual encoding:

1. **Position on a common scale** (bar lengths from the same axis)
2. **Position on non-aligned scales** (small multiples)
3. **Length** (single bar)
4. **Angle / slope** (line slope, pie slice)
5. **Area** (bubble, treemap)
6. **Volume / curvature**
7. **Shading / color saturation**

**Rule.** Encode the primary quantity using #1 or #2. Use color saturation only for tertiary signals.
