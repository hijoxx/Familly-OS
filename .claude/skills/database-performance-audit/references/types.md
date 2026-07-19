# Postgres type grid

| Domain | Postgres type | Avoid | Why |
|---|---|---|---|
| Technical ID | `uuid` (v7 if available) | random `uuid v4` PK | v7 is time-ordered → B-tree fragmentation goes down, cache hit ratio up. |
| External ID (Battle.net, etc.) | `bigint` or `text` (native source type) | re-encoded `uuid` | Stay diff-friendly with the source. |
| Timestamp | `timestamptz` **always** | `timestamp`, `bigint` epoch | TZ-aware, indexable, partitionable. |
| Date without time | `date` | `timestamptz` at midnight | Smaller, semantically correct. |
| Stable enum ≤ 10 values | `smallint` + EF value converter | `text`, `varchar(N)` | 2 bytes vs 10–40 bytes. Index 5–10× smaller. |
| Volatile/large enum | `text` | `varchar(N)` arbitrary | No Postgres perf gain at `varchar`. Use `CHECK length()` if domain has a real bound. |
| Decimal (money, exact stats) | `numeric(p,s)` | `double precision` | No FP drift. |
| Counter | `bigint` if any chance of unbounded growth | `int` on cumulative | 2 G is closer than you think. |
| Short free text | `text` + `CHECK length()` | `varchar(N)` | Same. |
| Long text (log line) | `text` (TOAST handles it) | external blob storage | Postgres handles ≤ 1 GB transparently. |
| Semi-structured | `jsonb` (NOT `json`) | `text` containing JSON | Binary, GIN-indexable, queryable. |
| Array | `int[]` / `text[]` | join table for low-bounded 0..n | OK if not filtered transactionally by value. GIN if filtered. |
| Range | `tsrange`, `int4range`, `tstzrange` | two columns + app logic | Native `&&` operator + GiST index. |

**Rule that sums it up:** smallest type covering the domain, TZ-aware everywhere, length constraints in `CHECK` not `varchar(N)`.

## Common pitfalls

- `varchar(50)` on names. Use `text` + `CHECK length() <= 50`.
- `DateTime` (no TZ) in a Snapshot record. Audited automatically by the architecture test? Add the check if not.
- `text` columns containing JSON. Lose `@>` operator, can't index sub-keys. Migrate to `jsonb`.
- `int` PK on append-only volume tables. The 2 G ceiling is closer than you think under heavy ingestion.
