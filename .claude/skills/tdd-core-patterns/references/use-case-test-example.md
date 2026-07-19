# Worked example: BookRideUseCase tests

A complete sociable-test example for a use case with real domain collaborators and fake secondary ports.

```csharp
public sealed class BookRideUseCaseTests
{
    private readonly FakeRideBookingRepository _rideBookingRepository;
    private readonly FakeTransactionPerformer _transactionPerformer;
    private readonly BookRideUseCase _useCase;

    public BookRideUseCaseTests()
    {
        _rideBookingRepository = new FakeRideBookingRepository();
        _transactionPerformer = new FakeTransactionPerformer();
        _useCase = new BookRideUseCase(_rideBookingRepository, _transactionPerformer);
    }

    [Fact]
    public async Task Should_CreateBooking_With_RequestedStatus_When_ValidCommand()
    {
        var command = new BookRideCommand(
            RiderId: RiderId.Of(Guid.NewGuid().ToString()),
            PickupAddress: Address.Of("Rue de Rivoli", "Paris", Coordinates.Of(48.8566, 2.3522)),
            DestinationAddress: Address.Of("Champs-Élysées", "Paris", Coordinates.Of(48.8738, 2.2950))
        );

        var bookingId = await _useCase.ExecuteAsync(command);

        var savedBooking = await _rideBookingRepository.GetByIdAsync(bookingId);
        Assert.NotNull(savedBooking);
        var snapshot = savedBooking.ToSnapshot();
        Assert.Equal(BookingStatus.Requested, snapshot.Status);
        Assert.Equal(command.RiderId, snapshot.RiderId);
        Assert.Equal(command.PickupAddress, snapshot.PickupLocation);
    }

    [Fact]
    public async Task Should_PublishRideBookingRequestedEvent_When_BookingCreated()
    {
        var command = ValidBookRideCommand();

        var bookingId = await _useCase.ExecuteAsync(command);

        var savedBooking = await _rideBookingRepository.GetByIdAsync(bookingId);
        Assert.NotNull(savedBooking);
        var events = _rideBookingRepository.CollectedEvents;
        Assert.Single(events);

        var @event = events[0];
        var bookingEvent = Assert.IsType<RideBookingRequested>(@event);
        Assert.Equal(bookingId, bookingEvent.BookingId);
        Assert.Equal(command.RiderId, bookingEvent.RiderId);
    }

    [Fact]
    public async Task Should_RejectBooking_When_InvalidPickupLocation()
    {
        var command = new BookRideCommand(
            RiderId: RiderId.Of(Guid.NewGuid().ToString()),
            PickupAddress: null!,
            DestinationAddress: Address.Of("Champs-Élysées", "Paris", Coordinates.Of(48.8738, 2.2950))
        );

        var exception = await Assert.ThrowsAsync<ArgumentException>(
            () => _useCase.ExecuteAsync(command)
        );
        Assert.Contains("Pickup location", exception.Message);

        Assert.Empty(_rideBookingRepository.FindAll());
    }

    private static BookRideCommand ValidBookRideCommand() =>
        new(
            RiderId: RiderId.Of(Guid.NewGuid().ToString()),
            PickupAddress: Address.Of("Rue de Rivoli", "Paris", Coordinates.Of(48.8566, 2.3522)),
            DestinationAddress: Address.Of("Champs-Élysées", "Paris", Coordinates.Of(48.8738, 2.2950)));
}
```

## What to notice

- **Real domain objects** everywhere (`Address.Of`, `Coordinates.Of`, `RiderId.Of`).
- **Fakes only for secondary ports** (`FakeRideBookingRepository`, `FakeTransactionPerformer`).
- **Snapshot assertions** for state verification (`snapshot.Status`, not `booking.Status`).
- **No Given/When/Then comments** — blank lines visually separate phases.
- **Business-scenario test names** (`Should_RejectBooking_When_InvalidPickupLocation`).
- **The repository fake honors the snapshot roundtrip** — `GetByIdAsync` returns a `FromSnapshot` copy, not the same instance saved.
