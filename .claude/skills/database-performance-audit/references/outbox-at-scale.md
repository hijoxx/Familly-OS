# Outbox at high throughput

1. **One outbox per BC**, in the BC's schema. Never shared.
2. **Minimum columns**: `id (uuid)`, `occurred_at (timestamptz)`, `processed_at (timestamptz NULL)`, `event_type (text)`, `payload (jsonb)`, `attempt_count (smallint)`, `last_error (text NULL)`.
3. **Partial index** `(occurred_at) WHERE processed_at IS NULL`. That's it. No full-table index on `processed_at`.
4. **GIN `jsonb_path_ops`** on `payload` only if event handlers filter content. Most don't.
5. **Dispatch in batch**: `SELECT … FOR UPDATE SKIP LOCKED LIMIT 100` to allow concurrent workers without lock contention.
6. **Cleanup**: `DROP PARTITION` (preferred), or `DELETE … WHERE processed_at < now() - 7 days` on small BCs.
7. **Backpressure alert** at > 100 k pending. That's the canary.

## Dispatch query

```sql
SELECT id, event_type, payload
FROM outbox_messages
WHERE processed_at IS NULL
ORDER BY occurred_at
FOR UPDATE SKIP LOCKED
LIMIT 100;
```

The `SKIP LOCKED` is essential — without it, multiple workers serialize.

## Failure handling

- `attempt_count` increments on each failure.
- `last_error` stores the latest exception message (truncate to 1 KB).
- After N failures (configurable, default 10), the row stays `processed_at IS NULL` but is excluded by the dispatch query (`AND attempt_count < @max_attempts`). Manual intervention via admin tooling.
- Alert when any row hits the failure threshold.

## Throughput at scale

For > 10 k events/day per BC:
- Partition the outbox by `created_at` (weekly or daily).
- Sustain dispatch with N workers (start with 2, scale by lag).
- Keep the partial-index advice — full-table index on `processed_at` is the classic mistake.
