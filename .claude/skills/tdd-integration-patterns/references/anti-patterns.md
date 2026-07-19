# Anti-patterns

## NO business logic in integration tests

```csharp
// WRONG — testing business rules in integration test
[Fact]
public async Task Should_RejectBooking_When_RiderHasActiveRide()
{
    // This tests business logic — belongs in unit tests!
}

// RIGHT — testing adapter persistence behavior
[Fact]
public async Task Should_PersistRide_With_ActiveStatus()
{
    // Tests that status enum correctly maps to database column
    var ride = RideMother.ARideWithStatus(RideStatus.Active);
    await _repository.SaveAsync(ride);
    var retrieved = await _repository.GetByIdAsync(ride.Id);
    Assert.Equal(RideStatus.Active, retrieved!.ToSnapshot().Status);
}
```

Business logic tests live in `tdd-core-patterns`. Integration tests verify that the adapter correctly persists / retrieves / serializes — nothing more.

## NO fake infrastructure in integration tests

```csharp
// WRONG — using fakes defeats the purpose
[Fact]
public async Task TestRepository()
{
    var repository = new FakeRideRepository();  // Not an integration test!
}

// RIGHT — real infrastructure
[Fact]
public async Task TestRepository()
{
    var repository = new EfCoreRideRepository(DbContext);  // Real database
}
```

If your "integration test" works against a fake, it's a unit test mislabeled.

## NO shared mutable state

```csharp
// WRONG — tests affect each other
public sealed class RideRepositoryTests
{
    private static EfCoreRideRepository _repository = null!;  // Shared!
}

// RIGHT — fresh state per test
public sealed class RideRepositoryTests : DatabaseTestBase
{
    private IRideRepository _repository = null!;

    public override async Task InitializeAsync()
    {
        await base.InitializeAsync();
        _repository = new EfCoreRideRepository(DbContext);
    }
}
```

Each test gets a fresh `DbContext` (or a transaction-scoped one that rolls back). The container can be shared (class scope); the state per test must not be.

## NO assertion on internal database schema

```csharp
// WRONG — peeking at column names directly
var sql = "SELECT status_code FROM rides WHERE id = @id";
var rawStatus = await DbContext.Database
    .ExecuteSqlRawAsync(sql, ...);
Assert.Equal("ACTIVE", rawStatus);

// RIGHT — go through the adapter
var retrieved = await _repository.GetByIdAsync(rideId);
Assert.Equal(RideStatus.Active, retrieved.ToSnapshot().Status);
```

Integration tests verify the **adapter's behavior**. They are not schema tests. If the adapter maps the enum to a different column name in the future, the test should still pass.
