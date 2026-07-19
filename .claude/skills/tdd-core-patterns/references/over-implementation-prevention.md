# GREEN-phase over-implementation prevention

The single most common failure mode in TDD: implementing things the test didn't demand.

## Enum TDD discipline

```csharp
// Test only asserts the Requested status
[Fact]
public void Should_CreateBooking_With_RequestedStatus()
{
    Assert.Equal(BookingStatus.Requested, booking.Status);
}

// WRONG enum — too many values
public enum BookingStatus
{
    Requested,   // Test demands this
    Confirmed,   // No test demands this yet
    Completed,   // No test demands this yet
    Cancelled    // No test demands this yet
}

// CORRECT — only the test-demanded value
public enum BookingStatus
{
    Requested
}
```

Evolution: add enum values only when new tests demand them.
- Next test: `Should_ConfirmBooking_When_DriverAssigned()` → add `Confirmed`.
- And so on.

## Domain event over-implementation

```csharp
// Test doesn't assert events!
[Fact]
public void Should_CreateBooking_When_ValidInput()
{
    var bookingId = useCase.Execute(riderId, pickup, destination);
    Assert.NotNull(bookingId);
}

// Don't implement domain events machinery if the test doesn't demand it:
// - List<IDomainEvent> _domainEvents
// - DomainEvents property
// - Event creation in factory
// - Event base classes

// CORRECT — only what the test demands
public sealed class RideBooking
{
    public static RideBooking Create(/* ... */)
    {
        return new RideBooking(/* ... */);
    }

    public RideBookingId Id { get; }  // Test demands this
}
```

The events machinery comes in when a test asserts on events.

## The mental rule

Before writing each line, ask: **"Does this line make THE failing test pass?"**

If no, delete it. If yes, keep it. The next test will demand the next line.

## Anti-pattern: "but the design doc says…"

Design documents describe the end state. They don't drive the next test. The failing test drives the next line. The design doc keeps the trajectory honest over many cycles, but it never substitutes for the test.
