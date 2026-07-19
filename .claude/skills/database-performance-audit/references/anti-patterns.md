# Anti-patterns to refuse in review

| Code | Why it's a no |
|---|---|
| `Include` on 3 collections, no `AsSplitQuery` | Cartesian explosion. |
| `varchar(50)` instead of `text` (+ `CHECK` if bounded) | No Postgres gain, rigid constraint. |
| `int` PK on an append-only volume table | 2 G ceiling reachable. `bigint` or `uuid v7`. |
| `DateTime` (no TZ) on any Entity | Multi-region drift. |
| Repo returns `IEnumerable<Entity>` | No `AsNoTracking`, potentially re-iterated. Prefer `IReadOnlyList<TSnapshot>`. |
| `_db.X.Where(...).Count() > 0` | `Any()`. |
| `await foreach (...) { ... await SaveChanges() ... }` | Anti-pattern absolute. Batch or COPY. |
| Manual edit of a merged migration | Env desync. |
| Status as `varchar` + `HasIndex` | Use `smallint` + partial index on the rare values. |
| `IsX bool` + `XAt DateTime?` redundancy | Drifts. Pick one source of truth. |
| `EnsureCreatedAsync()` in production | Bypasses migrations. |
| Full-table index on outbox `processed_at` | Use partial `WHERE processed_at IS NULL`. |
| Lazy loading proxies enabled | Ships N+1 invisibly. |
| `ToListAsync()` then `.Select(...)` in memory | Projection should happen in SQL. |
| Cross-aggregate FK with `OnDelete: Cascade` | Domain rule violation. Use `Restrict`. |
| Skip-based pagination at > 1 k offset | `O(n)` on Postgres. Use keyset cursor. |

## Phrasing in review

When flagging, link to the relevant reference file:

> `RaidSessionRepository.cs:42` — Returns `IEnumerable<RaidSessionEntity>` instead of `IReadOnlyList<RaidSessionSnapshot>`. See `references/linq-rules.md`. P1.

The reviewer learns the rule once; the fix is mechanical.
