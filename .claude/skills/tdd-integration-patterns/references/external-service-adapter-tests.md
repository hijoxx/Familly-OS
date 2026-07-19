# External service adapter testing

## Pattern: HTTP service mocking with WireMock

```csharp
using WireMock.Server;
using WireMock.RequestBuilders;
using WireMock.ResponseBuilders;

public sealed class HttpTripScannerTests : IAsyncLifetime
{
    private WireMockServer _server = null!;
    private HttpTripScanner _adapter = null!;

    public Task InitializeAsync()
    {
        _server = WireMockServer.Start();

        var httpClient = new HttpClient
        {
            BaseAddress = new Uri(_server.Url!)
        };

        _adapter = new HttpTripScanner(httpClient);
        return Task.CompletedTask;
    }

    public Task DisposeAsync()
    {
        _server.Dispose();
        return Task.CompletedTask;
    }

    [Fact]
    public async Task Should_ReturnDistance_When_ApiRespondsSuccessfully()
    {
        _server.Given(Request.Create().WithPath("/calculate").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithBodyAsJson(new { kilometers = 7.5, duration_minutes = 15 }));

        var pickup = Coordinates.Of(48.8566, 2.3522);
        var destination = Coordinates.Of(48.8738, 2.2950);

        var result = await _adapter.CalculateDistanceAsync(pickup, destination);

        Assert.Equal(7.5, result.Kilometers);
        Assert.Equal(15, result.DurationMinutes);
    }

    [Fact]
    public async Task Should_Throw_When_ApiReturnsServerError()
    {
        _server.Given(Request.Create().WithPath("/calculate").UsingPost())
            .RespondWith(Response.Create()
                .WithStatusCode(503)
                .WithBodyAsJson(new { error = "Internal server error" }));

        var pickup = Coordinates.Of(48.8566, 2.3522);
        var destination = Coordinates.Of(48.8738, 2.2950);

        await Assert.ThrowsAsync<ExternalServiceUnavailableException>(
            () => _adapter.CalculateDistanceAsync(pickup, destination)
        );
    }

    [Fact]
    public async Task Should_Retry_On_TransientFailure()
    {
        _server.Given(Request.Create().WithPath("/calculate").UsingPost())
            .InScenario("retry")
            .WillSetStateTo("retried")
            .RespondWith(Response.Create().WithStatusCode(504));

        _server.Given(Request.Create().WithPath("/calculate").UsingPost())
            .InScenario("retry")
            .WhenStateIs("retried")
            .RespondWith(Response.Create()
                .WithStatusCode(200)
                .WithBodyAsJson(new { kilometers = 5.0, duration_minutes = 10 }));

        var pickup = Coordinates.Of(48.8566, 2.3522);
        var destination = Coordinates.Of(48.8738, 2.2950);

        var result = await _adapter.CalculateDistanceAsync(pickup, destination);

        Assert.Equal(5.0, result.Kilometers);
    }
}
```

## Edge cases to cover

- Happy path (200 with valid body).
- 4xx error → expected domain exception.
- 5xx error → expected retryable / circuit-breaker behavior.
- Timeout → expected timeout exception.
- Malformed JSON response → expected parse error.
- Empty body → expected behavior (often: domain exception).
- Retry on transient failure (uses WireMock scenarios).

## On retry / circuit-breaker policies

If the adapter uses Polly:
- Test the **policy behavior** (retry count, backoff) via WireMock scenarios.
- Don't test Polly itself — its tests are in Polly.

If the adapter has no resiliency policy:
- Document that explicitly. The integration test surface forces the question.
