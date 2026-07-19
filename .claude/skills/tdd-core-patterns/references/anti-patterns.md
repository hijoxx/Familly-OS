# Anti-patterns in sociable core testing

## Don't use solitary tests for domain objects

```csharp
// BAD — isolating domain objects with mocks
var mockPickupAddress = new Mock<Address>().Object;
var mockDestinationAddress = new Mock<Address>().Object;

[Fact]
public void Should_CreateBooking()
{
    RideBooking.Book(riderId, mockPickupAddress, mockDestinationAddress);  // Too isolated
}

// GOOD — sociable tests with real domain collaborators
[Fact]
public void Should_CreateBooking_When_ValidAddresses()
{
    var pickup = Address.Of("Start", "Paris", Coordinates.Of(48.8566, 2.3522));
    var destination = Address.Of("End", "Paris", Coordinates.Of(48.8738, 2.2950));

    await _useCase.ExecuteAsync(new BookRideCommand(riderId, pickup, destination));
}
```

## Don't test every domain object directly

```csharp
// BAD — over-testing domain objects in isolation
public sealed class AddressTests { }      // tests all validation rules
public sealed class RideBookingTests { }  // tests all state transitions
public sealed class RiderIdTests { }      // tests all validation

// GOOD — test domain behavior through business scenarios
public sealed class BookRideUseCaseTests
{
    [Fact]
    public void Should_RejectBooking_When_InvalidPickup()
    {
        // Address validation emerges through the use case.
        // Aggregate state transitions validated through business flow.
        // All domain rules tested in context.
    }
}
```

## Don't mock what you own (Domain Layer)

```csharp
// BAD — mocking domain objects you control
var mockBooking = new Mock<RideBooking>().Object;
var mockCalculator = new Mock<DistanceCalculator>().Object;

// GOOD — use real domain objects, fake only external dependencies
var repository = new FakeRideBookingRepository();
var calculator = new DistanceCalculator();  // Real domain service
```

## Don't use real infrastructure in unit tests

```csharp
// BAD — real database/network in unit tests
// Using real database connection — too slow, not unit test
// Using real HTTP requests — not unit test

// GOOD — fake external dependencies
var repository = new FakeRideBookingRepository();
var apiClient = new FakeExternalApiClient();
```

Integration tests (with real infrastructure) live in `tdd-integration-patterns`. They're a separate test category.
