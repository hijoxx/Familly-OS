using System.Text.Json;
using FamilyOs.Kernel.Shared.Outbox;

namespace FamilyOs.Kernel.Shared.UnitTests.Outbox;

public sealed class InMemoryEventDispatcherTests
{
    private sealed record SampleEvent(string Payload) : IDomainEvent
    {
        public Guid EventId { get; init; } = Guid.NewGuid();
        public DateTime OccurredOn { get; init; } = DateTime.UtcNow;
    }

    private sealed record OtherEvent(int Number) : IDomainEvent
    {
        public Guid EventId { get; init; } = Guid.NewGuid();
        public DateTime OccurredOn { get; init; } = DateTime.UtcNow;
    }

    private sealed class CapturingHandler<TEvent> : IDomainEventHandler<TEvent> where TEvent : IDomainEvent
    {
        public List<TEvent> Received { get; } = [];

        public Task HandleAsync(TEvent domainEvent, CancellationToken cancellationToken = default)
        {
            Received.Add(domainEvent);
            return Task.CompletedTask;
        }
    }

    private sealed class StubServiceProvider(Dictionary<Type, object> services) : IServiceProvider
    {
        public object? GetService(Type serviceType) =>
            services.TryGetValue(serviceType, out var s) ? s : null;
    }

    private static StubServiceProvider WithHandlers<TEvent>(params IDomainEventHandler<TEvent>[] handlers)
        where TEvent : IDomainEvent =>
        new(new Dictionary<Type, object>
        {
            [typeof(IEnumerable<IDomainEventHandler<TEvent>>)] = handlers.ToList()
        });

    [Fact]
    public async Task DispatchAsync_Should_InvokeRegisteredHandler()
    {
        var handler = new CapturingHandler<SampleEvent>();
        var dispatcher = new InMemoryEventDispatcher(WithHandlers<SampleEvent>(handler));

        await dispatcher.DispatchAsync(new SampleEvent("hello"));

        handler.Received.Should().ContainSingle()
            .Which.Payload.Should().Be("hello");
    }

    [Fact]
    public async Task DispatchAsync_Should_InvokeAllHandlers_When_MultipleRegistered()
    {
        var h1 = new CapturingHandler<SampleEvent>();
        var h2 = new CapturingHandler<SampleEvent>();
        var dispatcher = new InMemoryEventDispatcher(WithHandlers<SampleEvent>(h1, h2));

        await dispatcher.DispatchAsync(new SampleEvent("broadcast"));

        h1.Received.Should().HaveCount(1);
        h2.Received.Should().HaveCount(1);
    }

    [Fact]
    public async Task DispatchAsync_Should_DoNothing_When_NoHandlerRegistered()
    {
        var dispatcher = new InMemoryEventDispatcher(new StubServiceProvider([]));

        var act = async () => await dispatcher.DispatchAsync(new SampleEvent("orphan"));

        await act.Should().NotThrowAsync();
    }

    [Fact]
    public async Task DispatchAsync_Should_NotInvokeHandlersOfOtherEventTypes()
    {
        var sampleHandler = new CapturingHandler<SampleEvent>();
        var otherHandler = new CapturingHandler<OtherEvent>();
        var sp = new StubServiceProvider(new()
        {
            [typeof(IEnumerable<IDomainEventHandler<SampleEvent>>)] = new List<IDomainEventHandler<SampleEvent>> { sampleHandler },
            [typeof(IEnumerable<IDomainEventHandler<OtherEvent>>)] = new List<IDomainEventHandler<OtherEvent>> { otherHandler }
        });
        var dispatcher = new InMemoryEventDispatcher(sp);

        await dispatcher.DispatchAsync(new SampleEvent("only-sample"));

        sampleHandler.Received.Should().HaveCount(1);
        otherHandler.Received.Should().BeEmpty();
    }

    [Fact]
    public async Task DispatchAsync_FromPayload_Should_DeserializeAndDispatch()
    {
        var handler = new CapturingHandler<SampleEvent>();
        var dispatcher = new InMemoryEventDispatcher(WithHandlers<SampleEvent>(handler));
        var typeName = typeof(SampleEvent).AssemblyQualifiedName!;
        var payload = JsonSerializer.Serialize(new SampleEvent("from-outbox"));

        await dispatcher.DispatchAsync(typeName, payload);

        handler.Received.Should().ContainSingle()
            .Which.Payload.Should().Be("from-outbox");
    }

    [Fact]
    public async Task DispatchAsync_FromPayload_Should_Throw_When_TypeCannotBeResolved()
    {
        var dispatcher = new InMemoryEventDispatcher(new StubServiceProvider([]));

        var act = async () => await dispatcher.DispatchAsync("Definitely.Not.A.Type, GhostAssembly", "{}");

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("Cannot resolve event type*");
    }
}
