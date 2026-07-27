---
name: data-analysis
description: Rigorous data analysis — frame the question, profile the data, normalize metrics, surface segments, communicate the finding. Use when producing a query, a KPI, a report, a dashboard, or any conclusion drawn from data.
---

# Skill: Data Analysis

**Focus:** how to go from raw data to a defensible answer, not how to draw the chart (see `data-visualization`).

This skill encodes a small set of non-negotiable rules distilled from CRISP-DM, Wickham's tidy data, Minto's pyramid, and the standard catalogue of statistical pitfalls. Apply them in order; skipping a step is the source of nearly every bad analysis.

---

## The 10-step checklist (mandatory)

Before publishing any analysis the agent must be able to answer **YES** to each:

1. The question is written in one SMART sentence.
2. Every metric has its **numerator AND denominator** stated by name.
3. The dataset has been profiled (row count, null %, distinct values, range, schema).
4. At least one segmentation has been checked for Simpson-style reversals.
5. Effect sizes are reported with confidence intervals — never p-values alone.
6. For any time-series claim, seasonality has been controlled (rolling avg or YoY).
7. The deliverable opens with a **BLUF** and supporting points pyramid-style.
8. Bar-chart y-axes start at zero (truncation must be explicitly justified).
9. The analysis is reproducible from a versioned dataset + parameterised code.
10. Every metric reported is tied to a **decision** ("if it doubled / halved we would…").

If any answer is NO, the analysis is not ready.

---

## 1. Question first — always

A well-framed question is worth ten queries.

- **Write the question as a single SMART sentence** before writing any SQL. Bad: *"How is engagement?"*. Good: *"What % of households created in Q1 2026 had ≥ 3 members log in during their first 14 days?"*
- **Apply 5 Whys** to convert a stakeholder request into the *underlying* question — the surface question is almost never the real one.
- Distinguish:
  - **North Star** — single number capturing core user value (e.g. weekly active households).
  - **Leading indicators** — predictive levers you can move this quarter (signup → activation → first upload).
  - **Lagging indicators** — confirm but cannot be steered directly (revenue, churn).

> **Anti-pattern.** A dashboard titled "Engagement" with 14 unlabelled charts and no question. Nobody can act on it because nobody knows what a win would look like.

---

## 2. Data quality — tidy or nothing

Wickham's tidy form: **one variable per column, one observation per row, one type of unit per table.** Most downstream pain comes from violating this.

- **Reshape to tidy form before exploring.** If two columns encode the same variable (`revenue_jan`, `revenue_feb`), melt them.
- **Profile every dataset on arrival:** rows, null %, distinct values per column, min/max, type. Document discrepancies *before* drawing conclusions.
- **Outliers are innocent until proven guilty.** Investigate and document; never silently drop. A spike may *be* the finding.
- **Detect outliers with a method matched to the distribution.** IQR (Q1−1.5·IQR / Q3+1.5·IQR) for unknown/skewed data; z-score (|z|>3) only when approximately normal.
- **Handle missing data explicitly.** State the mechanism (MCAR / MAR / MNAR) and the chosen treatment (drop, median-impute, model-based). Never let `NULL` silently become `0`.
- **De-duplicate on a stated business key**, not just `DISTINCT *`.

---

## 3. Metric design — name the denominator

Metrics are products with users; a bad one drives wrong decisions confidently.

- **Normalize before comparing.** Prefer ratios with an explicit denominator (per active user, per session, per minute). Absolute counts make growing populations look like product wins.
- **State the denominator in the metric name.** `retention_d7 = users_returning_d1_to_d7 / users_activated_d0`. If you can't name both numerator and denominator, you don't have a metric.
- **For rare events, report the base rate** alongside the test result. A 95%-accurate detector on a 0.1% base rate is mostly false positives.
- **Include the failures, not just the survivors.** When analysing "what makes accounts succeed", the denominator must include churned and dormant accounts — otherwise selection bias guarantees a flattering but useless answer.
- **Watch the denominator drift.** A "conversion rate" that changes because the numerator definition changed last sprint is a defect, not a finding.

> **Anti-pattern.** *"Premium users have higher retention than free users."* They self-selected for engagement — this conflates the effect of the plan with the trait that caused the upgrade.

---

## 4. Statistical guardrails

Correlation is not causation; significance is not effect size; multiple comparisons inflate false positives.

- **State the hypothesis (and the cut-off) before running the test.** Post-hoc subgroup hunting at α=0.05 across 20 segments yields a ~64% chance of a false positive.
- **Apply a multiple-comparisons correction** (Bonferroni minimum, Benjamini–Hochberg FDR for many correlated tests) whenever testing more than one hypothesis.
- **Report effect size + confidence interval, not just a p-value.** A "significant" 0.2% lift on 10M users can be statistically certain and practically irrelevant.
- **Pre-commit to sample size** via a power calculation. Stopping an A/B test "when it goes significant" inflates false positives.
- **Expect regression to the mean.** Anything measured at an extreme tends to be less extreme on re-measurement. Don't credit an intervention for a reversion that would have happened anyway.
- **Use "correlated with" language.** Reserve "causes" for randomised experiments or properly identified causal designs.

---

## 5. Segmentation & cohort analysis — never trust the aggregate

Averages over the whole user base hide everything that matters.

- **For any retention/engagement claim, show the cohort table, not the lifetime average.** Track D1 / D7 / D30 (or W1 / W4 / W12) curves per signup cohort.
- **Always check the aggregate AND at least one segmentation** (cohort, plan, platform). If conclusions reverse — Simpson's paradox — report the segments, not the aggregate.
- **Segment by acquisition source, plan, platform, and tenure at minimum** when interpreting any aggregate change.
- **A/B tests:** define unit of randomisation (user vs session), primary metric, duration, and minimum detectable effect *before launch*. Document guardrail metrics that must not regress.
- **For funnels**, define each step as an event (not a page) and report both step-to-step and end-to-end conversion on the same cohort.

> **Anti-pattern.** *"Retention is up 5% this month."* If new acquisition slowed, the surviving population is older and stickier — the product didn't improve, the mix changed.

---

## 6. Time-series specifics

A series decomposes into **trend + seasonality + residual**. Most "the metric jumped!" alerts are seasonality or noise.

- **Decompose before alerting** (STL for robustness; classical decomposition for a quick look).
- **Rolling average matched to the seasonal period:** 7-day for weekday effects, 28- or 30-day for monthly cycles, 12-month for annual. Never compare a Monday raw to a Sunday raw.
- **Bracket point forecasts with prediction intervals.** A point estimate without uncertainty is a lie of false precision.
- **Distinguish anomalies from change points.** Anomaly = spike that reverts. Change point = permanent shift in distribution. Different methods, different actions.
- **Compare like-for-like windows.** Year-over-year usually dominates week-over-week / month-over-month for seasonal businesses.

---

## 7. Communicating the result — BLUF + Minto

Lead with the conclusion. Then the supporting key points. Then the evidence. In that order.

- **Every deliverable opens with a 1–3 sentence BLUF**: the answer, the confidence, the recommendation. The reader should be able to stop reading there.
- **Structure the body as Minto's pyramid**: conclusion → 3–5 mutually-exclusive supporting points → evidence under each.
- **Label charts with the *finding*, not the variable.** "Signups recovered to baseline in week 3" beats "Signups by week".
- **Pair every chart with one sentence stating what it shows and what to do** with it. A chart that needs explaining in conversation is incomplete.
- **One conclusion per slide / per section.** If a section supports two ideas, split it.

---

## 8. Reproducibility

Another person (or you in six months) must be able to re-run the analysis on the same inputs and get the same outputs.

- **Pin the data version**, not just the code. Snapshot the query (timestamp + WHERE) or use an immutable dataset id.
- **Define every metric in one place** (a metrics layer / semantic model). If `weekly_active_user` is computed three different ways in three dashboards, all three are wrong.
- **End each notebook session with "Restart kernel & Run all".** Out-of-order cell execution is the #1 source of notebook reproducibility bugs.
- **Parameterise queries** — never hardcode dates or IDs mid-script. Put them at the top with sensible defaults.
- **Log assumptions inline:** *"Assumes a user counted active if they had ≥1 session ≥30s in the trailing 7 days. Excludes employee accounts (`is_internal = true`)."*

---

## 9. Anti-patterns — refuse on sight

| Anti-pattern | Why it's wrong | Fix |
|---|---|---|
| Vanity metric (total signups, page views) | Can't be tied to a decision | Replace with actionable ratio |
| Cherry-picked time window | Conclusion changes with start date | Show full series, highlight window |
| Single data point | N=1 is an anecdote | Show distribution or comparison period |
| Truncated y-axis on a bar chart | Visual exaggerates effect | Start at zero or switch to line chart |
| "X causes Y" from observational data | Confounders unverified | Use "associated with" |
| Aggregate without segmentation check | Hides Simpson's paradox | Always inspect at least one segmentation |
| Comparing per-user metrics across cohorts of different sizes without normalization | Mix-shift confound | Cohort by signup period |
| Reporting a p-value alone | No effect size, no practical reading | Add effect size + 95% CI |

---

## 10. Quick recipes

**"Is X up or down?"** → Show the full time series, with the comparison window highlighted, a rolling average matched to seasonality, and a YoY comparator. State the effect size and its 95% CI. State the segmentation that was checked.

**"Why did X change?"** → Decompose into trend / seasonality / residual. Then segment the residual by the top 3 candidate drivers. Report which segments moved and how much each contributed to the aggregate.

**"Is feature A better than feature B?"** → A/B framework. Define unit, metric, MDE, duration *before* launching. Pre-register guardrail metrics. Use Bonferroni / FDR if there are multiple metrics. Report effect size + 95% CI per metric.

**"What's the health of segment Z?"** → Pull the cohort table (D1/D7/D30). Compare against a peer cohort or rolling average baseline. Surface a percentile / z-score, not just the raw number.

---

## Frameworks referenced

- **CRISP-DM** — six-phase cyclical workflow (Business → Data → Prep → Model → Eval → Deploy).
- **Tidy Data** — Wickham, JStatSoft 2014.
- **Pyramid Principle** — Minto, McKinsey 1973.
- **BLUF** — Bottom Line Up Front.
- **SMART** goals — Specific, Measurable, Achievable, Relevant, Time-bound.
- **5 Whys** — Toyota.
- **North Star + input metrics** — Sean Ellis / Reforge.
- **Vanity vs actionable metrics** — Ries, *The Lean Startup*.
- **Simpson's paradox**, **garden of forking paths** (Gelman & Loken), **regression to the mean**.
