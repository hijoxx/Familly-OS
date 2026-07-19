# Observability — non-negotiable at 500K DAU

- **`pg_stat_statements`** on in prod. Daily top-50 dump by `total_exec_time`.
- **`auto_explain`** for queries > 100 ms.
- **OpenTelemetry** `AddEntityFrameworkCoreInstrumentation()` (we run Aspire — almost free).
- **`pg_stat_user_tables.n_dead_tup / n_live_tup`** per table, alert at > 20 %.
- **Slow query log** > 500 ms → Sentry / dedicated alert channel.

## What to alert on

| Signal | Threshold | Why |
|---|---|---|
| Query p99 > 500 ms | Hold for 5 min | Hot path degradation |
| `n_dead_tup / n_live_tup` > 20 % | Per table | Autovacuum falling behind |
| Outbox pending > 100 k | Hold for 5 min | Dispatcher down or behind |
| Replication lag > 60 s | Immediate | Replica reads stale |
| Connection pool saturation > 80 % | Hold for 5 min | App-tier hung or unhealthy |
| Disk usage > 80 % | Immediate | Plan growth |
| Bloat % per index > 30 % | Weekly | Plan `REINDEX CONCURRENTLY` |

## Dashboards to build

- Per-table size + bloat trend.
- Per-query p50/p95/p99 latency with the SQL text.
- Per-BC outbox pending count.
- Replication lag.
- Autovacuum activity.

These run on the same observability stack as the application (OpenTelemetry → Tempo/Mimir/Grafana).
