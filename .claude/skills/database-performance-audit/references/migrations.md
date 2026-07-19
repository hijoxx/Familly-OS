# Migrations — house rules

1. **One migration per PR.** Never edit merged migrations.
2. **`DROP COLUMN` / `DROP TABLE` → two-step** (deprecate, then drop in next PR).
3. **No long lock** — `CREATE INDEX CONCURRENTLY` in raw SQL inside migration code if the table is hot.
4. **CI runs migration** against representative dump (≥ 1 % of prod size).
5. **Rollback documented** in commit body if non-trivially reversible.
6. **Test asserts** `_db.Database.GetPendingMigrations()` is empty.

## Two-step destructive change pattern

Removing a column safely takes 2 releases:

**Release 1 — Deprecate:**
- Stop reading from the column in application code.
- Stop writing to the column in application code.
- Add a comment in the EntityConfiguration: `// DEPRECATED in r29, drop in r30`.
- Ship.

**Release 2 — Drop:**
- Migration removes the column.
- Migration removes the EntityConfiguration mapping.
- Ship.

If the column has a unique constraint or FK, plan the drop order carefully.

## `CREATE INDEX CONCURRENTLY`

For a hot table, never block writes with a `CREATE INDEX` in the standard migration runner. Use raw SQL with `CONCURRENTLY`:

```csharp
migrationBuilder.Sql(
    "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_combat_events_pull_ts ON combat_events (pull_id, ts);",
    suppressTransaction: true);
```

`suppressTransaction: true` is mandatory — `CREATE INDEX CONCURRENTLY` cannot run in a transaction.

## CI assertion

In an integration test:

```csharp
[Fact]
public async Task Migrations_should_be_up_to_date()
{
    var pending = await _db.Database.GetPendingMigrationsAsync();
    pending.Should().BeEmpty(
        "all migrations must have been applied — run `dotnet ef database update` locally");
}
```

This catches the "forgot to add the migration" bug pre-merge.
