# RED phase + scaffold (integration)

## Wishful thinking example

Write the test as if the adapter exists.

```csharp
[Fact]
public async Task Should_SaveAndRetrieveRide()
{
    var ride = RideMother.APendingRide();

    await _repository.SaveAsync(ride);  // Method doesn't exist yet
    var retrieved = await _repository.GetByIdAsync(ride.Id);

    Assert.NotNull(retrieved);
    Assert.Equal(ride.ToSnapshot(), retrieved.ToSnapshot());
}
```

This fails to compile. That's RED.

## Scaffold example

Minimal adapter to compile + return a *behaviorally failing* result.

```csharp
namespace RideBookingContext.Infrastructure.Repositories;

public sealed class EfCoreRideRepository : IRideRepository
{
    private readonly AppDbContext _dbContext;

    public EfCoreRideRepository(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task SaveAsync(Ride ride, CancellationToken ct = default)
    {
        // Scaffold — behavioral failure
        return Task.CompletedTask;
    }

    public Task<Ride?> GetByIdAsync(RideId rideId, CancellationToken ct = default)
    {
        return Task.FromResult<Ride?>(null);  // Scaffold — behavioral failure
    }
}
```

The test now compiles. `SaveAsync` does nothing. `GetByIdAsync` returns null. The assertion `Assert.NotNull(retrieved)` fails. RED for the right reason.

## GREEN phase

Implement the snapshot-roundtrip mapping: domain → EntityConfiguration → DbSet → retrieve → EntityConfiguration → domain.

## CLEAN CODE phase

- Extract the snapshot mapping into static methods on the entity.
- Add the `AsSplitQuery()` if children are loaded.
- Move queries to compiled queries if hot.
- Remove any dead code from the scaffold.

Refactoring only happens when the test is green.
