# Anti-patterns

## NO direct domain access

```csharp
// WRONG — importing domain in E2E test
using RideBookingContext.BusinessLogic.Domain;
using RideBookingContext.BusinessLogic.UseCases;

[Fact]
public async Task TestBooking()
{
    var useCase = new BookRideUseCase();  // Direct use case access!
    var ride = new Ride(...);             // Domain import!
    var result = await useCase.ExecuteAsync(...);  // Direct execution!
}

// CORRECT — HTTP only
[Fact]
public async Task TestBooking()
{
    var response = await _client.PostAsJsonAsync("/api/v1/rides", request);
    Assert.Equal(HttpStatusCode.Created, response.StatusCode);
}
```

## NO database assertions

```csharp
// WRONG — direct database access
[Fact]
public async Task TestBooking()
{
    await _client.PostAsJsonAsync("/api/v1/rides", request);

    using var scope = _factory.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var ride = await dbContext.Rides.FirstOrDefaultAsync();  // Direct DB access!
    Assert.Equal("REQUESTED", ride.Status);
}

// CORRECT — verify via API
[Fact]
public async Task TestBooking()
{
    var createResponse = await _client.PostAsJsonAsync("/api/v1/rides", request);
    var content = await createResponse.Content.ReadFromJsonAsync<JsonElement>();
    var bookingId = content.GetProperty("booking_id").GetString();

    var getResponse = await _client.GetAsync($"/api/v1/rides/{bookingId}");
    var booking = await getResponse.Content.ReadFromJsonAsync<JsonElement>();
    Assert.Equal("REQUESTED", booking.GetProperty("status").GetString());
}
```

## NO shared mutable state

```csharp
// WRONG — tests share state
public sealed class RidesApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private static readonly FakeRideRepository Repository = new();  // Shared!

    [Fact]
    public async Task TestOne()
    {
        // Modifies shared repository
    }

    [Fact]
    public async Task TestTwo()
    {
        // Sees state from TestOne!
    }
}

// CORRECT — fresh state per test
public sealed class RidesApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public RidesApiTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
        // Factory creates fresh fakes per test run
    }
}
```
