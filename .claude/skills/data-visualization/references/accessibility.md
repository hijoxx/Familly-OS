# Accessibility (WCAG POUR)

A chart must be **P**erceivable, **O**perable, **U**nderstandable, **R**obust.

- **Contrast:** text ≥ 4.5:1; data marks ≥ 3:1 vs background AND vs adjacent marks (WCAG 1.4.11).
- **Never color-only.** Add patterns, shapes, line styles, or direct labels (WCAG 1.4.1).
- **Alt text** = chart type + subject + headline finding. Example: *"Bar chart of revenue by region for Q4 2025; West leads at $2.1 M, East trails at $0.4 M."*
- For non-trivial charts, **expose a `<table>`** with the underlying data behind a toggle.
- **Keyboard navigation:** every interactive element reachable via Tab; operable via Enter / Space / arrows.
- **Screen-reader summary** near the chart describing the takeaway — alt text alone is inadequate.

## Tooling gotchas

- D3 / SVG charts default to no accessible content. You ship the `<title>`, `<desc>`, `role` attributes manually.
- Canvas-based charts (Chart.js high-density mode) are inaccessible without an explicit fallback `<table>` or ARIA description.
- Image-based exports (PNG / JPEG) need alt text at the consuming site (Slack, email, doc). Generate it as a caption.

## The chart's data table

For any chart shipped to a dashboard, expose the underlying data table:
- A "View data" toggle that swaps the chart for a `<table>` with sortable columns.
- Or a "Download CSV" link.

This is both accessibility AND a journalistic / auditing feature. Reviewers love it.
