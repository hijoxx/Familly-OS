# Repository adapter testing

## Pattern: interface compliance testing

Test that the adapter correctly implements the repository interface.

```csharp
public sealed class EfCoreRideRepositoryTests : DatabaseTestBase
{
    private IRideRepository _repository = null!;

    public override async Task InitializeAsync()
    {
        await base.InitializeAsync();
        _repository = new EfCoreRideRepository(DbContext);
    }

    [Fact]
    public async Task Should_SaveAndRetrieveRide_When_Valid()
    {
        var ride = RideMother.APendingRide();

        await _repository.SaveAsync(ride);
        var retrieved = await _repository.GetByIdAsync(ride.Id);

        Assert.NotNull(retrieved);
        Assert.Equal(ride.ToSnapshot(), retrieved.ToSnapshot());
    }

    [Fact]
    public async Task Should_ReturnNull_When_RideNotFound()
    {
        var nonExistentId = RideId.Of(Guid.NewGuid().ToString());

        var result = await _repository.GetByIdAsync(nonExistentId);

        Assert.Null(result);
    }

    [Fact]
    public async Task Should_UpdateExistingRide_When_SavedAgain()
    {
        var ride = RideMother.APendingRide();
        await _repository.SaveAsync(ride);

        ride.Confirm();
        await _repository.SaveAsync(ride);

        var retrieved = await _repository.GetByIdAsync(ride.Id);
        Assert.NotNull(retrieved);
        Assert.Equal(RideStatus.Confirmed, retrieved.ToSnapshot().Status);
    }

    [Fact]
    public async Task Should_FindRidesByRiderId()
    {
        var riderId = RiderId.Of(Guid.NewGuid().ToString());
        var ride1 = RideMother.ARideForRider(riderId);
        var ride2 = RideMother.ARideForRider(riderId);
        var otherRide = RideMother.APendingRide();

        await _repository.SaveAsync(ride1);
        await _repository.SaveAsync(ride2);
        await _repository.SaveAsync(otherRide);

        var rides = await _repository.GetByRiderIdAsync(riderId);

        Assert.Equal(2, rides.Count);
        var rideIds = rides.Select(r => r.Id.ToString()).ToList();
        Assert.Contains(ride1.Id.ToString(), rideIds);
        Assert.Contains(ride2.Id.ToString(), rideIds);
    }
}
```

## Snapshot roundtrip pattern

```csharp
[Fact]
public async Task Should_PreserveAllFields_Through_Persistence()
{
    var ride = RideMother.ACompletedRideWithAllFields();
    var originalSnapshot = ride.ToSnapshot();

    await _repository.SaveAsync(ride);
    var retrieved = await _repository.GetByIdAsync(ride.Id);

    Assert.NotNull(retrieved);
    Assert.Equal(originalSnapshot, retrieved.ToSnapshot());
}
```

A "completed ride with all fields" Mother forces every column to carry a value — catches `null` mappings, type mismatches, dropped columns.

## Edge cases to cover per repository

- Save + retrieve (happy path).
- Not found.
- Update of existing (save twice).
- Concurrent update (optimistic concurrency exception).
- Soft-delete behavior if applicable.
- Query by foreign key (find by riderId, find by status).
- Pagination boundaries (empty page, last page, cursor at edge).
- Large dataset (≥ 1 k rows for one parent → query stays fast).
