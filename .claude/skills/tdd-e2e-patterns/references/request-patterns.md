# Request patterns

```csharp
// POST with JSON body
var response = await client.PostAsJsonAsync("/api/v1/rides", new { rider_id = "123" });

// GET with path parameter
var response = await client.GetAsync($"/api/v1/rides/{bookingId}");

// GET with query parameters
var response = await client.GetAsync("/api/v1/rides?status=PENDING");

// PUT/PATCH for updates
var response = await client.PutAsync($"/api/v1/rides/{bookingId}/cancel", null);

// DELETE
var response = await client.DeleteAsync($"/api/v1/rides/{bookingId}");

// With headers (authentication)
client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "token-123");
var response = await client.PostAsJsonAsync("/api/v1/rides", request);
```

## Anonymous object request bodies

Tests use anonymous objects matching the JSON wire format:

```csharp
var request = new
{
    rider_id = "rider-123",      // snake_case in JSON
    pickup_address = "Paris",
    destination_address = "Lyon"
};
```

This is intentional — the test models the wire contract, not the C# DTO. If the DTO changes shape but the wire contract stays stable, the test stays green.

## Validation error scenarios

```csharp
[Fact]
public async Task Should_Return400_When_MissingRequiredField()
{
    var request = new
    {
        rider_id = "rider-123"
        // Missing pickup_address and destination_address
    };

    var response = await _client.PostAsJsonAsync("/api/v1/rides", request);

    Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    var content = await response.Content.ReadAsStringAsync();
    Assert.Contains("pickup_address", content, StringComparison.OrdinalIgnoreCase);
}
```

Assert on the structured error response shape if your API contract defines one (e.g. RFC 7807 Problem Details).
