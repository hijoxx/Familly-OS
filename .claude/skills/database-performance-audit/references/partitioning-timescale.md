# Partitioning + TimescaleDB

## When to partition

Any of these:
- > 100 M rows projected at 1 year.
- Hot/cold ratio strong (95 % reads on last 7 days).
- Retention contract (regulatory or operational).
- High-throughput append with autovacuum struggling.

## TimescaleDB defaults

| Param | Suggested | Why |
|---|---|---|
| `chunk_time_interval` | 1 day (high-write) to 7 days (moderate) | Chunk must fit in `shared_buffers / 4`. |
| Compression | On for chunks > 7 days old | 10–20× typical on log data. |
| `compress_segmentby` | Hot grouping key | E.g. `pull_id` on combat events. |
| Retention | 90 days uncompressed + S3 archive | Trade off cost / historical query. |
| Continuous aggregates | Yes for any dashboard | Saves 90 % of dashboard CPU. |

**Coordination:** if retention drops raw data at 90 days, the CAGG refresh `start_offset` must be **strictly smaller** than 90 days, else the CAGG refresh fails on missing chunks.

## Non-Timescale partitioning

For outbox + churn-heavy tables: native Postgres `RANGE PARTITION BY (created_at)`, weekly. Cleanup = `DETACH PARTITION` + `DROP TABLE`. Instant, no vacuum.

```sql
CREATE TABLE outbox_messages (
  id           uuid NOT NULL,
  created_at   timestamptz NOT NULL,
  processed_at timestamptz,
  event_type   text NOT NULL,
  payload      jsonb NOT NULL
) PARTITION BY RANGE (created_at);

CREATE TABLE outbox_messages_2026w20 PARTITION OF outbox_messages
  FOR VALUES FROM ('2026-05-11') TO ('2026-05-18');
```

## Continuous aggregates (CAGGs)

For Timescale dashboards: precompute hourly/daily/weekly rollups. Refresh policy aligned with chunk interval. Query the CAGG in dashboards, not raw chunks.

```sql
CREATE MATERIALIZED VIEW combat_events_hourly
WITH (timescaledb.continuous) AS
SELECT
  time_bucket('1 hour', ts) AS bucket,
  pull_id,
  COUNT(*)         AS event_count,
  SUM(damage)      AS total_damage
FROM combat_events
GROUP BY 1, 2;
```
