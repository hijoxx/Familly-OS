# Dashboards and interaction

## Dashboards — overview → zoom → details on demand

Apply Shneiderman's mantra. A dashboard is for at-a-glance monitoring (Few), not exploration.

- **Above the fold:** 4–8 **KPI cards** or a single hero chart. Each KPI card carries: label, current value, comparison (vs prior period or target), one micro-trend (sparkline or arrow).
- **Use bullet charts** for KPIs that have a target: bold bar = actual, crosshair = target, gray bands = poor/fair/good. Replaces every gauge and speedometer.
- **Alerts:** shape/icon **plus** color. Never color alone.
- **Drill-down on every aggregate.** Every aggregate KPI is clickable; every aggregate chart offers ≥ 1 filter facet (time, region, segment).
- **Max 7 charts per screen.** Beyond that, attention fragments. Use tabs or paginate.
- **Time range and refresh-time** displayed once, top-right. Mixed time ranges across panels silently lie.

---

## Interaction — to defer detail, never to hide it

- **Tooltips** show exact value + unit + comparator. **Never** put information needed for the headline insight inside a tooltip (inaccessible to keyboard, print, screenshots, screen readers).
- **Brushing & linking** when there are ≥ 2 coordinated views. Indicate the active selection on every linked view.
- **Time-range scrubber** for any time-series dashboard. Default to a sensible window (last 30 days). Persist the user's choice across the session.
- **Faceting / small multiples > a filter dropdown** when categories are ≤ 12 — comparison is instant, no clicking.
- **Static where static is enough.** A PDF export must contain every value needed to read the chart; interactivity is sugar, not the meal.
