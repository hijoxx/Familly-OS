---
name: outbox-pattern
description: Strict rules for FamilyOs's transactional Outbox — IOutboxUnitOfWork, OutboxProcessor, OutboxCleanup. Covers the 10 hard rules (sealed, ILogger not Console, transactional dispatch boundary, retry policy, DLQ, observability, partial indexing, per-BC isolation), the audit checklist, and the operational-opacity failure modes an outbox is prone to. Use when touching anything under Kernel.Shared/Outbox or when adding a new BC that emits domain events.
---

# Skill: Outbox pattern (FamilyOs)

**Focus:** make sure every domain event raised inside a transaction reaches its handler **exactly once and eventually**, with full observability and bounded retries. The Outbox is the most-critical infrastructure in a hexagonal + DDD system — if it leaks events, the system is silently broken.

The standard this skill enforces exists because an Outbox is easy to ship **functionally correct but operationally opaque**: `Console.WriteLine` instead of `ILogger`, non-`sealed` classes at the heart of the dispatch, `DateTime.UtcNow` baked into event timestamps instead of `ICurrentDateTimeProvider`. This skill is the bar to reach 9 / 10 — and it backs the FamilyOs platform invariant that the append-only journal (`TimeSlot` / `Task` / `Engagement` events) never silently drops an event.

---

## The 10 hard rules (refuse on sight)

1. **Domain events leave the aggregate via `RaiseDomainEvent(...)`**, never via direct repository or bus calls. The use case never knows the bus exists.
2. **The unit of work is the trust boundary.** `IOutboxUnitOfWork.SaveChangesAsync(ct)` must persist the aggregate **and** the outbox row in the same database transaction. No "save then enqueue."
3. **One outbox table per bounded-context schema.** No shared outbox. A BC's outbox must never reference another BC's events.
4. **`ILogger<T>`, never `Console.*`.** Every log line is structured (`{MessageId}`, `{EventType}`, `{Context}`, `{RetryCount}`). The Aspire / OpenTelemetry pipeline catches them. **This is the rule most often violated — `Console.*` scattered through `OutboxProcessor.cs` and the hosted services instead of a structured logger.**
5. **Every concrete Outbox class is `sealed`.** `OutboxMessage`, `OutboxProcessor`, `OutboxProcessorHostedService`, `OutboxCleanupHostedService`, `EfCoreOutboxRepository`, etc.
6. **`OccurredOn` / `CreatedAt` / `ProcessedAt` come from `ICurrentDateTimeProvider`, never `DateTime.UtcNow` direct.** Tests must freeze time.
7. **The dispatcher loop typed-catches.** `catch (Exception ex) when (ex is not OperationCanceledException)` — never swallow cancellation.
8. **`RetryCount` is bounded by `MaxRetries`.** After exhaustion, the message moves to a DLQ partition (or a dedicated `dead_letter` flag). Manual triage, alert raised.
9. **The outbox index is partial.** Postgres: `CREATE INDEX ix_outbox_pending ON outbox (created_at) WHERE processed_at IS NULL`. Full-table indexes on `processed_at` carry the entire history forever.
10. **No business logic in the dispatcher.** It only resolves a handler and calls it. Routing, fan-out, idempotence keys, all live in the handler.

---

## The flow (canonical)

```
[ UseCase ]
    │  changes aggregate state, raises DomainEvent
    ▼
[ Aggregate.RaiseDomainEvent(e) ]
    │
    ▼
[ IOutboxUnitOfWork.Track(aggregate) ]
    │
    ▼
[ IOutboxUnitOfWork.SaveChangesAsync(ct) ]
    │  BEGIN TX
    │    INSERT INTO bc.aggregate_table (...);
    │    INSERT INTO bc.outbox (id, event_type, payload, created_at) VALUES (...);
    │  COMMIT TX
    ▼
[ OutboxProcessor (background) ]
    │  every N ms: SELECT FOR UPDATE SKIP LOCKED 100 WHERE processed_at IS NULL AND retry_count < max
    │  for each row:
    │      try: IEventDispatcher.DispatchAsync(eventType, payload, ct)
    │      on ok: UPDATE outbox SET processed_at = now() WHERE id = ...
    │      on err: UPDATE outbox SET retry_count = retry_count + 1, last_error = ... WHERE id = ...
    ▼
[ IEventHandler<TEvent> in same BC, OR an event-bus adapter to cross-BC ]
```

---

## Files in this repo

| Layer | File |
|---|---|
| Port (UoW) | `src/Kernel.Shared/Outbox/IOutboxUnitOfWork.cs` |
| Port (repo) | `src/Kernel.Shared/Outbox/IOutboxRepository.cs` |
| Port (dispatcher) | `src/Kernel.Shared/Outbox/IEventDispatcher.cs` |
| Domain event base | `src/Kernel.Shared/{DomainEvent,BaseEvent}.cs` |
| Outbox row | `src/Kernel.Shared/Outbox/OutboxMessage.cs` |
| Processor (logic) | `src/Kernel.Shared/Outbox/OutboxProcessor.cs` |
| Processor hosted | `src/Kernel.Shared/Outbox/OutboxProcessorHostedService.cs` |
| Cleanup hosted | `src/Kernel.Shared/Outbox/OutboxCleanupHostedService.cs` |
| EF Core adapter (per-BC) | `src/{BC}/{BC}.Infrastructure/Persistence/EfCoreOutboxUnitOfWork.cs` |
| In-memory dispatcher | `src/Kernel.Shared/.../Outbox/InMemoryEventDispatcher.cs` |
| RabbitMQ dispatcher | (planned per CLAUDE.md) |

---

## Audit checklist (per BC adding the outbox)

1. **Does the use case ever `await bus.Publish(...)` or `await repo.SaveAsync()` followed by event publishing?** Reject. Must go through `IOutboxUnitOfWork.SaveChangesAsync`.
2. **Does the BC's EF migration include the `outbox` table with a partial index `WHERE processed_at IS NULL`?**
3. **Is `OutboxProcessorHostedService` registered in `Program.cs` with the BC's context key?**
4. **Is there an integration test that does `SaveChangesAsync` → assert one new outbox row?**
5. **Is there an integration test that runs the processor against a recording dispatcher and asserts the row is marked processed?**
6. **Is there a unit test for the failure path that asserts `RetryCount` is incremented and `LastError` is set?**
7. **Are all logs structured (`logger.LogX("...", arg1, arg2)`), not `Console.WriteLine`?**
8. **Is `MaxRetries` configurable per BC?** Outbox for "send welcome email" tolerates more retries than "publish balance update".

### Severity

- **P0**: `await repository.SaveAsync()` followed by `await bus.Publish()` outside a single transaction. Lost events guaranteed under crash.
- **P0**: No partial index. Outbox grows unbounded, polling query degrades.
- **P0**: `Console.WriteLine` in any hot path. Operators blind.
- **P1**: No DLQ / dead-letter handling after `MaxRetries`. Poisoned messages loop forever.
- **P1**: Non-`sealed` `OutboxProcessor` / `OutboxMessage`. Inheritance subverts contracts.
- **P2**: No log of `LastError` content with stack trace.

---

## The five anti-patterns we keep seeing

1. **Two-phase send.** "Save the aggregate, *then* publish the event." First crash drops the event. **Always one transaction.**
2. **In-line side effects.** `EmailHandler` sends the email synchronously from the same transaction. If SMTP times out, the transaction rolls back even though the user was created. **Handlers run after the transaction commits.**
3. **Cross-BC handler resolution.** A handler in BC A subscribed to events in BC B. Couples deployments. Use an event bus per BC and a translation/ACL layer.
4. **Logging the whole payload at `Information`.** PII leak. Log `EventType` + `MessageId` + correlation; redact payload to `Debug`.
5. **Reusing the same `IOutboxUnitOfWork` across requests.** Scoped lifetime. One per HTTP request / per command.

---

## Concrete patches (the fixes to reach the standard)

### Fix 1 — `Console.WriteLine` → `ILogger<T>`

`src/Kernel.Shared/Outbox/OutboxProcessor.cs`:

```csharp
public sealed class OutboxProcessor(
    IOutboxRepository outboxRepository,
    IEventDispatcher eventDispatcher,
    ILogger<OutboxProcessor> logger)
{
    public async Task<int> ProcessBatchAsync(
        int batchSize = 100,
        int maxRetries = 3,
        CancellationToken cancellationToken = default)
    {
        var messages = await outboxRepository.GetPendingAsync(batchSize, maxRetries, cancellationToken);
        var processedCount = 0;

        foreach (var message in messages)
        {
            if (cancellationToken.IsCancellationRequested) break;

            try
            {
                await eventDispatcher.DispatchAsync(message.EventType, message.Payload, cancellationToken);
                message.MarkAsProcessed();
                await outboxRepository.UpdateAsync(message, cancellationToken);
                processedCount++;
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                message.RecordFailure(ex.Message);
                await outboxRepository.UpdateAsync(message, cancellationToken);
                logger.LogError(ex,
                    "Outbox dispatch failed. MessageId={MessageId} EventType={EventType} RetryCount={RetryCount}",
                    message.Id, message.EventType, message.RetryCount);
            }
        }

        return processedCount;
    }
}
```

### Fix 2 — `sealed`

Add `sealed` to:
- `public sealed class OutboxMessage`
- `public sealed class OutboxProcessor`

Both flagged at `OutboxMessage.cs:35` and `OutboxProcessor.cs:45`.

### Fix 3 — `ICurrentDateTimeProvider` in event factories

`OutboxMessage.FromDomainEvent(...)` and `OutboxMessage.MarkAsProcessed()` must take a `DateTime` parameter (the caller provides it from the injected provider). The processor passes `clock.UtcNow` to `MarkAsProcessed`. Same for `DomainEvent` / `BaseEvent` — the aggregate's factory captures the timestamp from the provider injected into the use case.

### Fix 4 — DLQ for exhausted retries

After `RetryCount >= MaxRetries`, the row is no longer picked by `GetPendingAsync`. That's correct, but we need:
- A `dead_letter` view (or `WHERE retry_count >= max`).
- A metric (`outbox_dead_letter_count{bc=...}`) exported via OpenTelemetry.
- An alert (e.g. > 0 for 5 min triggers).

---

## Performance notes (for high-throughput BCs)

FamilyOs's write load is the append-only journal — many small adjustments (`TimeSlot` edits, `Task` status changes, `Engagement` adjustments) across households, each raising a domain event. As that journal grows, the Outbox:

- **Partial index** is mandatory (rule #9). Without it, the polling query becomes `Seq Scan` at ~ 10 M rows.
- **Batch size** of 100 is fine to 10 k events/s. Above that, increase `batchSize` and parallelise across columns (hash by `id`).
- **`SELECT FOR UPDATE SKIP LOCKED`** is the right concurrency primitive. Don't use it with EF tracking — use a dapper raw call inside the repository.
- **Cleanup** must be aggressive: messages older than 7 days and `processed_at IS NOT NULL` are dropped. Otherwise the table swells past the partial index's range.
- **Partition by `created_at`** (range partition) above 10 k messages/day. Drop old partitions instead of `DELETE`.

Cross-link: see `database-performance-audit` rule 9 ("Outbox indexed full-table on `(processed_at)` instead of partial `WHERE processed_at IS NULL`").

---

## Tests to write before touching Outbox

1. **`OutboxProcessor_logs_error_with_message_id_when_dispatch_fails`** — recording logger asserts the structured log entry.
2. **`OutboxProcessor_increments_retry_count_on_failure`** — recording repository asserts the new value.
3. **`OutboxProcessor_continues_with_next_message_when_one_fails`** — three messages, second throws, first and third are processed.
4. **`OutboxProcessor_stops_on_cancellation`** — token cancelled mid-batch, remaining messages untouched.
5. **`OutboxMessage_is_sealed`** — architecture test.
6. **`Integration_outbox_row_created_in_same_transaction_as_aggregate`** — Testcontainer Postgres + assert atomicity (kill the connection between INSERTs, expect rollback of both).

---

## Pairs with

- `technical-debt-audit` — the Outbox is a common concentration of infrastructure debt.
- `secondary-adapter-pattern` — handlers that write to external services (Resend, Vonage, RabbitMQ) live downstream of the Outbox.
- `database-performance-audit` — Outbox indexing and partitioning under load.
- `transactional-email` — email handlers triggered by domain events go through the Outbox, never inline.
