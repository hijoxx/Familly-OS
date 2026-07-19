# Event testing patterns

## Event accumulation testing

```csharp
public sealed class DomainEventsTests
{
    [Fact]
    public void Should_AccumulateEvents_WithoutImmediatePublishing()
    {
        var booking = RideBookingMother.APendingBooking();

        booking.Confirm();

        var events = booking.DomainEvents;
        Assert.Equal(2, events.Count);  // BookingRequested + BookingConfirmed
        Assert.IsType<RideBookingRequested>(events[0]);
        Assert.IsType<RideBookingConfirmed>(events[1]);
    }

    [Fact]
    public void Should_ClearEvents_After_Processing()
    {
        var booking = RideBookingMother.APendingBooking();
        booking.Confirm();
        Assert.True(booking.DomainEvents.Count > 0);

        booking.ClearDomainEvents();

        Assert.Empty(booking.DomainEvents);
    }
}
```

## Through-use-case event verification

```csharp
[Fact]
public async Task Should_PublishRideBookingRequestedEvent_When_BookingCreated()
{
    var command = ValidBookRideCommand();

    var bookingId = await _useCase.ExecuteAsync(command);

    var events = _rideBookingRepository.CollectedEvents;
    Assert.Single(events);
    var @event = Assert.IsType<RideBookingRequested>(events[0]);
    Assert.Equal(bookingId, @event.BookingId);
}
```

The fake repository captures the events the aggregate raised, exposing them as `CollectedEvents`. Assertions happen against the collection.

## Rules

- **Don't write event tests until a use case asserts on events.** Event machinery should emerge from the failing test.
- **Test event payload, not just type.** `Assert.IsType<...>` alone is weak — also assert on key fields.
- **`ClearDomainEvents`** is invoked by the outbox / persistence layer, not by domain code. Test it once per aggregate, not on every flow.
