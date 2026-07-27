# Schema — structural rules

## One Postgres schema per bounded context

`identity`, `log_ingestion`, `pve_analytics`, etc. No shared tables. Cross-BC = outbox event only.

## snake_case everywhere

```csharp
optionsBuilder.UseSnakeCaseNamingConvention();
```

(`Npgsql.EntityFrameworkCore.PostgreSQL.NamingConventions` package). Without it, every `psql \d`, every `EXPLAIN`, every dashboard ships with quoted PascalCase identifiers. The DBA suffers.

## No cascade between aggregates

`OnDelete(DeleteBehavior.Restrict)` or `NoAction` is the default. `Cascade` only inside an aggregate (child collection that has no life of its own).

## Optimistic concurrency

Any table updated by > 1 use case OR concurrently with an event handler:

```csharp
builder.UseXminAsConcurrencyToken();
```

Native Npgsql support. Without it, login + profile edit + a concurrent scope change on the same user is a lost-update race.

## Soft delete

Not by default. If RGPD / audit requires it:

```csharp
// EntityConfiguration
builder.Property(x => x.DeletedAt).HasColumnType("timestamptz");
builder.HasQueryFilter(x => x.DeletedAt == null);
```

And in SQL:

```sql
CREATE INDEX idx_account_active
  ON accounts (id)
  WHERE deleted_at IS NULL;
```

Never `is_deleted boolean` (drifts).

## Audit / temporal

- **Sparse history** → `created_at` + `updated_at` + outbox events. Enough for 90 % of cases.
- **Queried history** → dedicated history table populated via event handler. Don't use temporal tables (poor Postgres integration in 2026).
