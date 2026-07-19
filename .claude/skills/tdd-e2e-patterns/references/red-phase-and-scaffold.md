# RED phase + scaffold (E2E)

## Wishful thinking example

Write the test as if the endpoint already exists.

```csharp
[Fact]
public async Task Should_Return201_When_BookingRide()
{
    var request = new
    {
        rider_id = "rider-123",
        pickup_address = "Paris",
        destination_address = "Lyon"
    };

    var response = await _client.PostAsJsonAsync("/api/v1/rides", request);  // Endpoint doesn't exist!

    Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    var content = await response.Content.ReadFromJsonAsync<JsonElement>();
    Assert.True(content.TryGetProperty("booking_id", out _));
}
```

This test fails to compile or 404s on the endpoint. That's RED.

## Scaffold example

Minimal endpoint to compile + return a *behaviorally failing* response.

```csharp
using Microsoft.AspNetCore.Mvc;

namespace UberAPI.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public sealed class RidesController : ControllerBase
{
    [HttpPost]
    public IActionResult BookRide([FromBody] BookRideRequest request)
    {
        // Scaffold — returns wrong value for behavioral failure
        return Created("", new { booking_id = (string?)null });
    }
}

public record BookRideRequest(string RiderId, string PickupAddress, string DestinationAddress);
```

Now the test compiles, hits the endpoint, and **fails on the assertion** (`booking_id` is null when the test expects a non-empty string). That's the RED state we want — failing for the right reason.

## GREEN phase

Wire the controller to the use case (which exists from `tdd-core-patterns` RED → GREEN). Return the actual booking ID. The test goes green.

## CLEAN CODE phase

- Remove the placeholder `null` return.
- Add request validation if it emerged from the test.
- Move the request record next to other DTOs.
- Refactor the route group if patterns have stabilized.

Never refactor in RED. Never refactor in GREEN. Only refactor when the test is green and the next test hasn't been written yet.
