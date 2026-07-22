using System.Collections;
using System.Text.Json;

namespace FamilyOs.Kernel.Shared.Outbox;

public sealed class InMemoryEventDispatcher(IServiceProvider serviceProvider) : IEventDispatcher
{
    public async Task DispatchAsync(IDomainEvent domainEvent, CancellationToken cancellationToken = default)
    {
        var handlerInterface = typeof(IDomainEventHandler<>).MakeGenericType(domainEvent.GetType());
        var enumerableType = typeof(IEnumerable<>).MakeGenericType(handlerInterface);

        if (serviceProvider.GetService(enumerableType) is not IEnumerable handlers)
            return;

        var handleMethod = handlerInterface.GetMethod(nameof(IDomainEventHandler<IDomainEvent>.HandleAsync))!;

        foreach (var handler in handlers)
        {
            var task = (Task)handleMethod.Invoke(handler, [domainEvent, cancellationToken])!;
            await task;
        }
    }

    public async Task DispatchAsync(string eventType, string payload, CancellationToken cancellationToken = default)
    {
        var type = Type.GetType(eventType)
            ?? throw new InvalidOperationException($"Cannot resolve event type '{eventType}'.");

        if (JsonSerializer.Deserialize(payload, type) is not IDomainEvent deserialized)
            throw new InvalidOperationException($"Payload for '{eventType}' is not a valid IDomainEvent.");

        await DispatchAsync(deserialized, cancellationToken);
    }
}
