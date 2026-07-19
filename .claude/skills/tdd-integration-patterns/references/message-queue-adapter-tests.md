# Message queue adapter testing

## Pattern: RabbitMQ with Testcontainers

```csharp
using Testcontainers.RabbitMq;
using RabbitMQ.Client;

public sealed class RabbitMqEventPublisherTests : IAsyncLifetime
{
    private RabbitMqContainer _container = null!;
    private IConnection _connection = null!;

    public async Task InitializeAsync()
    {
        _container = new RabbitMqBuilder()
            .WithImage("rabbitmq:3-management")
            .Build();

        await _container.StartAsync();

        var factory = new ConnectionFactory
        {
            Uri = new Uri(_container.GetConnectionString())
        };
        _connection = await factory.CreateConnectionAsync();
    }

    public async Task DisposeAsync()
    {
        _connection.Dispose();
        await _container.DisposeAsync();
    }

    [Fact]
    public async Task Should_PublishEvent_To_CorrectQueue()
    {
        var publisher = new RabbitMqEventPublisher(_connection);
        var @event = new RideBookingRequested(
            BookingId: "booking-123",
            RiderId: "rider-456"
        );

        await publisher.PublishAsync(@event);

        using var channel = await _connection.CreateChannelAsync();
        var result = await channel.BasicGetAsync("ride-events", autoAck: true);

        Assert.NotNull(result);
        var body = JsonSerializer.Deserialize<JsonElement>(result.Body.ToArray());
        Assert.Equal("booking-123", body.GetProperty("booking_id").GetString());
    }
}
```

## Edge cases to cover

- Publish + receive (happy path).
- Routing key correctness (right queue receives).
- Headers / metadata (correlation ID, occurred-at).
- Serialization of complex payloads (lists, optional fields, dates).
- Behavior when the queue doesn't exist (auto-declare? throw?).
- Behavior when the connection drops mid-publish.

## On the consumer side

If the adapter also consumes:
- Test that a message arriving on the queue triggers the handler.
- Test ack / nack behavior on success / failure.
- Test dead-letter routing on N failures.
- Test deduplication if the adapter is supposed to be idempotent.
