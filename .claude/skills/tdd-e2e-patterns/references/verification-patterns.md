# Verification patterns

## State verification via API (preferred)

```csharp
[Fact]
public async Task Should_PersistBooking()
{
    var request = new
    {
        rider_id = "rider-123",
        pickup_address = "Paris",
        destination_address = "Lyon"
    };

    var createResponse = await _client.PostAsJsonAsync("/api/v1/rides", request);
    var createContent = await createResponse.Content.ReadFromJsonAsync<JsonElement>();
    var bookingId = createContent.GetProperty("booking_id").GetString();

    var getResponse = await _client.GetAsync($"/api/v1/rides/{bookingId}");

    Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
    var booking = await getResponse.Content.ReadFromJsonAsync<JsonElement>();
    Assert.Equal("REQUESTED", booking.GetProperty("status").GetString());
    Assert.Equal("rider-123", booking.GetProperty("rider_id").GetString());
}
```

Always prefer API verification when available — exercises the read path too.

## Repository inspection (when necessary)

```csharp
[Fact]
public async Task Should_SaveBookingToRepository()
{
    var fakeRepository = _factory.Services.GetRequiredService<IRideRepository>();

    await _client.PostAsJsonAsync("/api/v1/rides", validRequest);

    var allRides = await fakeRepository.GetAllAsync();
    Assert.Single(allRides);
}
```

**Use sparingly.** When the read endpoint doesn't yet exist, or the side-effect isn't queryable via API.

## Event verification

```csharp
[Fact]
public async Task Should_PublishBookingCreatedEvent()
{
    var spyEventPublisher = _factory.Services.GetRequiredService<IEventPublisher>() as SpyEventPublisher;

    await _client.PostAsJsonAsync("/api/v1/rides", validRequest);

    var events = spyEventPublisher!.PublishedEvents;
    Assert.Single(events);
    Assert.Equal("RideBookingRequested", events[0].GetType().Name);
}
```

A `SpyEventPublisher` records all published events. Asserts on type + payload.
