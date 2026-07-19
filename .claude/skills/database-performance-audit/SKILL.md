---
name: database-performance-audit
description: Database performance audit for EF Core 10 + PostgreSQL 17 + TimescaleDB at scale (target ~500K DAU, write-heavy ingestion). Covers Postgres types, LINQ tracking/projection/loading strategy, indexing (composite, partial, covering, GIN), schema design (snake_case, schema per BC, optimistic concurrency, soft delete), partitioning + TimescaleDB, outbox at high throughput, migrations strategy, and observability. Use when reviewing or designing any DbContext, EntityConfiguration, repository query, migration, or when planning a new bounded context.
---

# Skill: Database Performance Audit (EF Core 10 + Postgres + TimescaleDB)

**Focus:** ship a schema and a query layer that survives ~500K DAU without ad-hoc rewriting. Two outcomes: (1) **read p99 < 200 ms** on the hot APIs, (2) **ingestion ≥ 30 k events/s sustained** without autovacuum collapsing.

Distilled from the EF Core team's perf guidance, the Npgsql provider docs, Postgres 17 indexing references (Crunchy, pganalyze, Tiger Data, AWS RDS), Timescale's chunk/compression/CAGG playbook, and Andrew Lock's strongly-typed-IDs series.

---

## The 12 hard rules (refuse on sight)

1. **`DateTime` (no TZ) in any Entity, Snapshot, or domain object.** Always `DateTimeOffset` (C#) → `timestamptz` (Postgres). Server-region drift is silent and lethal.
2. **`varchar(N)` for an enum.** Low-cardinality stable enums → `smallint` + EF value converter. Each conversion divides the index by 5–10×.
3. **`EnsureCreatedAsync()` in any production-bound `Program.cs`.** Does not run migrations; locks the BC out of schema evolution. Use `MigrateAsync()`.
4. **A `jsonb` field stored as `text`** (we lose validation, query operators, compression). `HasColumnType("jsonb")` always.
5. **Lazy loading proxies enabled (`UseLazyLoadingProxies`).** N+1 too easy to ship. Project to Snapshot/DTO via `Select` instead.
6. **`Include` of > 1 collection without `AsSplitQuery()`.** Guaranteed cartesian explosion.
7. **A repo that returns an Entity instead of a Snapshot/DTO.** Materializes too much, doubles memory, blocks projection pushdown.
8. **A table > 100 M lines projected at 1 y, append-only, with no partitioning plan.** Timescale hypertable (time-series) or native RANGE partition (outbox, logs).
9. **Outbox indexed full-table on `(processed_at)` instead of partial `WHERE processed_at IS NULL`.** 99.99 % of the index entries are dead weight.
10. **A hot table with concurrent updates and no `UseXminAsConcurrencyToken()`.** Lost updates guaranteed under 500K DAU.
11. **An `INSERT` loop > 10 k rows via `AddRange` + `SaveChanges`.** Use `NpgsqlConnection.BeginBinaryImport` (COPY binary). 8–50× faster.
12. **A migration that does `DROP COLUMN` / `DROP TABLE` in one PR.** Two-step: deprecate-then-drop, separated by at least one deploy.

---

## The audit grid — what to check, in order

| # | Axis | What you check first |
|---|---|---|
| 1 | Schema evolution | Every `Program.cs` uses `MigrateAsync()`. CI test asserts `GetPendingMigrations()` is empty. |
| 2 | Types | grep `DateTime[ ?]` / `varchar(` / `HasColumnType("text")` in `*Snapshot.cs` and `*Entity.cs`. |
| 3 | Concurrency | grep `UseXminAsConcurrencyToken` — at least every aggregate updated by multiple use cases. |
| 4 | Indexing | EXPLAIN ANALYZE on top 10 endpoints. Composite indexes match `WHERE` + `ORDER BY`. No single-column indexes on low-cardinality columns. |
| 5 | Outbox | Partial index `WHERE processed_at IS NULL`. Partition by `created_at` if > 10 k events/day. |
| 6 | Hot path / time-series | Hypertable created? `add_compression_policy`? `add_retention_policy`? |
| 7 | LINQ | grep `\.Include(` — anything with > 1 collection has `AsSplitQuery`. grep `ToListAsync()` — followed by a `.Select(...)` is a smell. |
| 8 | Naming | `UseSnakeCaseNamingConvention()` enabled per DbContext. |
| 9 | FKs | Cross-aggregate `OnDelete` is `Restrict` or `NoAction`. Cascade only inside an aggregate. |
| 10 | Observability | `pg_stat_statements` activated. OpenTelemetry EF Core span. Slow query log at 500 ms. |

---

## PR checklist (paste into description)

- [ ] Postgres types match `references/types.md`.
- [ ] All filtered columns have an index (or doc'd as intentional seq-scan).
- [ ] LINQ queries project to Snapshot/DTO, not Entity.
- [ ] `Include` on > 1 collection → `AsSplitQuery`.
- [ ] No lazy loading.
- [ ] Migration has no destructive `DROP` without two-step plan.
- [ ] New table > 100 M rows projected → partitioning decision made.
- [ ] New aggregate with concurrent writes → `UseXminAsConcurrencyToken`.
- [ ] FKs have explicit `OnDelete` (never default).
- [ ] `pg_stat_statements` impact eyeballed in staging EXPLAIN.

---

## How to use this skill in review

1. Open the PR's modified files. Run a mental pass against the audit grid above — at least 1 issue identified per axis is the goal.
2. For each finding, classify severity:
   - **P0** = blocker / data-loss risk / hard-rule violation.
   - **P1** = measurable friction or pain at the next traffic tier.
   - **P2** = polish, consistency drift.
3. Phrase findings as `file_path:line` with the fix one-liner. No vague "improve X."
4. Cross-check against the typical query: ask the owner "what's the worst-case row count at 6 months?" before approving a new table without partitioning.

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| Postgres type grid (timestamps, enums, decimals, jsonb, arrays, ranges) | `references/types.md` |
| LINQ house rules — tracking, loading strategy, N+1, pagination, aggregations, bulk, compiled queries | `references/linq-rules.md` |
| Indexing — composite ordering, covering, partial, GIN, ghost indexes | `references/indexing.md` |
| Schema rules — one schema per BC, snake_case, FKs, optimistic concurrency, soft delete, audit | `references/schema-rules.md` |
| Partitioning + TimescaleDB — chunk size, compression, retention, CAGGs | `references/partitioning-timescale.md` |
| Outbox at high throughput — partial index, FOR UPDATE SKIP LOCKED, cleanup, backpressure | `references/outbox-at-scale.md` |
| Migrations — two-step destructive changes, CONCURRENTLY indexes, CI assertions | `references/migrations.md` |
| Observability — pg_stat_statements, auto_explain, OpenTelemetry, autovacuum | `references/observability.md` |
| Anti-patterns to refuse in review | `references/anti-patterns.md` |

---

## Reference docs (cited)

- [Efficient Querying — EF Core (Microsoft Learn)](https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying)
- [Advanced Performance Topics — EF Core](https://learn.microsoft.com/en-us/ef/core/performance/advanced-performance-topics)
- [Tracking vs No-Tracking — EF Core](https://learn.microsoft.com/en-us/ef/core/querying/tracking)
- [Five levels of performance tuning for an EF Core query — The Reformed Programmer](https://www.thereformedprogrammer.net/five-levels-of-performance-tuning-for-an-ef-core-query/)
- [PostgreSQL Schema Design — Tiger Data](https://www.tigerdata.com/learn/postgresql-performance-tuning-designing-and-implementing-database-schema)
- [PostgreSQL Multicolumn Indexes — official docs](https://www.postgresql.org/docs/current/indexes-multicolumn.html)
- [Indexing JSONB in Postgres — Crunchy Data](https://www.crunchydata.com/blog/indexing-jsonb-in-postgres)
- [GIN Indexes — pganalyze](https://pganalyze.com/blog/gin-index)
- [Designing high-performance time series tables — AWS](https://aws.amazon.com/blogs/database/designing-high-performance-time-series-data-tables-on-amazon-rds-for-postgresql/)
- [PostgreSQL + Outbox Pattern Revamped — DEV (Part 1)](https://dev.to/msdousti/postgresql-outbox-pattern-revamped-part-1-3lai)
- [About continuous aggregates — Timescale Docs](https://www.tigerdata.com/docs/use-timescale/latest/continuous-aggregates/about-continuous-aggregates)
- [Npgsql COPY](https://www.npgsql.org/doc/copy.html)
- [Strongly-typed IDs in EF Core — Andrew Lock](https://andrewlock.net/strongly-typed-ids-in-ef-core-using-strongly-typed-entity-ids-to-avoid-primitive-obsession-part-4/)
