# Indexing — the grid

## When to index

- **Always**: PK, FK that is filtered (verify it actually is), columns in repeated `WHERE`/`ORDER BY`/`JOIN`.
- **Often**: `GROUP BY` on high-volume tables.
- **Rarely**: bool/enum in isolation — low selectivity, seq scan stays competitive.
- **Never**: "just in case." Each index is write cost + space + planner time.

## Composite ordering

Order columns by:
1. Equality predicates first, highest cardinality leading.
2. At most one range/inequality column next.
3. ORDER BY column last, if its direction matches.

Example: `WHERE pull_id = @x AND ts >= @t ORDER BY ts` → `(pull_id, ts)`.

## Covering index (`INCLUDE`)

For hot reads, include returned columns to enable index-only scans:

```sql
CREATE INDEX idx_run_player_user
  ON run_players (user_id, run_id)
  INCLUDE (total_damage, total_healing);
```

Use after measurement (`EXPLAIN (ANALYZE, BUFFERS)`), not preemptively.

## Partial index

When 95 % of rows are never filter-matched, index only the 5 %:

```sql
CREATE INDEX idx_outbox_pending
  ON outbox_messages (created_at)
  WHERE processed_at IS NULL;
```

FamilyOs-typical use cases: outbox (pending), time slots (upcoming only), engagements (active only).

## GIN on JSONB

Prefer `jsonb_path_ops` operator class — smaller, faster, supports `@>` and `@?`:

```sql
CREATE INDEX idx_outbox_payload
  ON outbox_messages USING GIN (payload jsonb_path_ops);
```

If you never filter the JSONB body, **don't index it.** Storage is cheap, but write overhead on a JSONB GIN is significant (~3–5× the B-tree cost).

## Ghost indexes to remove on every pass

- **Unused** (`pg_stat_user_indexes.idx_scan = 0` over 30 days).
- **Redundant** (`(a, b)` covers `(a)` → drop `(a)`).
- **Duplicates** (migration + `HasIndex` without name → two indexes on same columns).
