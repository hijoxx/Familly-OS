# LINQ — house rules

## Tracking

| Query shape | Use |
|---|---|
| Read → DTO/Snapshot via `Select` | Nothing — projection is untracked by construction. |
| Read of full Entity (rare) | `AsNoTracking()` |
| Graph with shared parent via `Include` | `AsNoTrackingWithIdentityResolution()` |
| Read for write | Default tracking. Load **only** aggregate root. |

A FamilyOs repo returns a Snapshot. So **always project to Snapshot directly**, never `ToList()` of Entity then `Map`. The latter doubles memory and disables column pruning + projection pushdown.

```csharp
// WRONG
var entities = await _db.TimeSlots.Include(s => s.Occurrences).ToListAsync();
return entities.Select(e => e.ToSnapshot()).ToList();

// RIGHT
return await _db.TimeSlots
    .Where(s => s.UserId == userId)
    .Select(s => new TimeSlotSnapshot(
        s.Id, s.StartedAt, s.EndedAt,
        s.Occurrences.Select(p => new PullSnapshot(p.Id, p.BossId, p.Result)).ToList()))
    .AsNoTracking()
    .ToListAsync();
```

## Loading strategy

- **Lazy loading is banned.** No proxies. Aggregate root is the source of truth, not nav properties.
- **Eager loading via `Include` + `Select`** is the default — always combined with projection.
- **Explicit loading** is for admin tooling and batch-by-children only.

## N+1 + cartesian explosion

- Loop with `_db.X.FirstOrDefault(...)` inside → batch with `Where(x => ids.Contains(x.Id))`.
- `Include(x => x.Collection1).Include(x => x.Collection2)` → add `AsSplitQuery()` or split into two queries.

## Pagination

- `OrderBy` always. Otherwise the cursor is non-deterministic.
- `Skip` is O(n) on Postgres at large offset. Past 1 k rows, switch to keyset/cursor: `WHERE created_at < @cursor ORDER BY created_at DESC LIMIT N`.

## Aggregations

- `Any()` > `Count() > 0`. Postgres stops at first hit.
- A `Count` / `Sum` / `Any` should translate to SQL — if EF falls back to in-memory, refactor the projection.

## Bulk

| Volume | Method |
|---|---|
| 1–100 rows | `AddRange` + `SaveChanges` (EF 10 batches via `MERGE … RETURNING`, default 42 stmts/round). |
| 100–10 k rows | Same, tune `MaxBatchSize`. |
| > 10 k rows | **`NpgsqlConnection.BeginBinaryImport` (COPY binary)**. The right tool for log ingestion. |

EFCore.BulkExtensions.PostgreSql is a viable LINQ-style fallback — benchmark before adopting.

## Compiled queries

`EF.CompileAsyncQuery` is for **stable, identified hot paths** (login, single-character fetch, top leaderboard). Save ~20 % CPU on the LINQ translation step. Keep < 5 per BC, else it's gold-plating.
