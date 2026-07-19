# Technical debt audit — {YYYY-MM}

**Scope:** {what was audited}. {Branch name}.

**Methodology:** four parallel passes — providers/email, design-pattern compliance, code smells, test coverage. Each axis scored independently then composed.

**Codebase volume:** {N} C# files · {N} LOC source · {N} LOC tests · {N} `.csproj` · {N} bounded contexts.

---

## TL;DR

| Axis | Score | Verdict |
|---|---|---|
| Design-pattern compliance | x.y / 10 | {one-line} |
| Code smells | x.y / 10 | {one-line} |
| Test coverage & quality | x.y / 10 | {one-line} |
| Providers & email surface | x.y / 10 | {one-line} |
| **Composite** | **x.y / 10** | {one-line verdict} |

**Bottom line:** {2-3 sentences. What's the headline? What changes since previous audit?}

---

## Severity legend

- **P0 — blocker** · **P1 — high** · **P2 — medium** · **P3 — low**

---

## 1. Design-pattern compliance

### 1.1 Scoreboard

| Pattern | Score | Status |
|---|---|---|
| Snapshot pattern | x / 10 | |
| Outbox pattern | x / 10 | |
| Layer dependencies | x / 10 | |
| `ICurrentDateTimeProvider` | x / 10 | |
| `sealed` on concrete classes | x / 10 | |
| Strongly-typed IDs | x / 10 | |
| `Result<T>` pattern | x / 10 | |
| No async in Domain | x / 10 | |
| Naming convention | x / 10 | |
| No mocking frameworks | x / 10 | |

### 1.2 Findings

#### P0 — {title}
{file:line}, {effort}, {impact}, {fix sketch}.

#### P1 — {title}

#### P2 — {title}

---

## 2. Code smells

### 2.1 Quantitative inventory

| Indicator | Count | Severity | Notes |
|---|---|---|---|

### 2.2 P0 detail — {title}

### 2.3 P1 detail — {title}

---

## 3. Test coverage & quality

### 3.1 Quantitative

| Metric | Value | Comment |
|---|---|---|

### 3.2 Per-BC matrix

| BC | Unit | Integration | E2E | Architecture | Maturity |
|---|:---:|:---:|:---:|:---:|:---:|

### 3.3 Findings

---

## 4. Providers & email

### 4.1 What's good
### 4.2 What's broken
- **P0** —
- **P0** —
- **P1** —
- **P2** —

---

## 5. BC maturity index

| BC | LOC | Tests | Score | Profile |
|---|---:|---:|---:|---|

---

## 6. Remediation plan

### Wave 1 — same-week
| # | Item | Files | Effort | Owner |
|---|---|---|---|---|

### Wave 2 — same-sprint
| # | Item | Files | Effort | Owner |
|---|---|---|---|---|

### Wave 3 — quarter
| # | Item | Effort |
|---|---|---|

---

## 7. New architecture tests to add

1.
2.
3.

---

## 8. Skills proposed / refreshed

| Skill | Purpose |
|---|---|

---

## 9. Composite score & verdict

**x.y / 10** today. Wave 1 → ~{x+1}. Wave 2 → ~{x+2}.

**Recommendation:** {schedule, treat as guard-rail, etc.}

---

## Appendix A — files referenced

## Appendix B — methodology & reproducibility
