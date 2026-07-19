# DDD pattern integration (sociable approach)

## Aggregate design validation through use cases

- Aggregate boundaries emerge through business scenario testing.
- Invariants are verified through realistic use case flows.
- Cross-aggregate references validated in context.
- Business logic concentration verified through natural usage patterns.

## Event-driven testing through business flows

- Event accumulation tested through use case execution.
- Event data verified through real domain object interactions.
- Event clearing validated through repository fake behavior.
- Event-driven communication patterns tested end-to-end within core.

See `event-testing.md` for concrete patterns.

## Transaction boundary testing through use cases

- `TransactionPerformer` usage verified through use case orchestration.
- Transaction boundaries respected through realistic business flows.
- Rollback behavior tested through use case failure scenarios.
- Demonstrates proper transaction scope in business context.

## The snapshot pattern in tests

Repository fakes **must** use the snapshot roundtrip — store domain objects via `ToSnapshot()`, return via `FromSnapshot()`. This mirrors the production persistence path and prevents tests from relying on reference equality.

```csharp
public sealed class FakeRideBookingRepository : IRideBookingRepository
{
    private readonly Dictionary<RideBookingId, RideBookingSnapshot> _store = new();

    public Task SaveAsync(RideBooking booking, CancellationToken ct = default)
    {
        _store[booking.Id] = booking.ToSnapshot();
        return Task.CompletedTask;
    }

    public Task<RideBooking?> GetByIdAsync(RideBookingId id, CancellationToken ct = default)
    {
        return Task.FromResult(_store.TryGetValue(id, out var s) ? RideBooking.FromSnapshot(s) : null);
    }
}
```

Tests then naturally exercise the snapshot path — and you catch bugs where mutable shared state was leaking via the repository.
