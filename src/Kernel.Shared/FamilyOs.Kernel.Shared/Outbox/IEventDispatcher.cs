namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// SECONDARY PORT: Event Dispatcher
///
/// Dispatches domain events to their handlers.
/// The OutboxProcessor uses this to deliver events.
///
/// IMPLEMENTATIONS:
/// ═════════════════
/// 1. InMemoryEventDispatcher (sync, same process)
///    - Resolves handlers via DI container
///    - Calls handlers directly
///    - Good for: monolith, testing, development
///
/// 2. RabbitMqEventDispatcher (async, distributed)
///    - Publishes to RabbitMQ exchanges
///    - Other services subscribe to queues
///    - Good for: microservices, production
///
/// DISPATCHING STRATEGY:
/// Each bounded context has its own dispatcher that knows about
/// its own event handlers. Cross-context events go through the
/// message bus (RabbitMQ) for loose coupling.
/// </summary>
public interface IEventDispatcher
{
    /// <summary>
    /// Dispatches a domain event to its handler(s).
    ///
    /// For in-memory: Resolves IDomainEventHandler&lt;T&gt; and calls HandleAsync.
    /// For RabbitMQ: Publishes to the appropriate exchange.
    /// </summary>
    /// <param name="domainEvent">The event to dispatch</param>
    /// <param name="cancellationToken">Cancellation token</param>
    Task DispatchAsync(IDomainEvent domainEvent, CancellationToken cancellationToken = default);

    /// <summary>
    /// Dispatches a serialized event from the outbox.
    ///
    /// Deserializes the event using the type name, then dispatches.
    /// </summary>
    /// <param name="eventType">The assembly-qualified type name</param>
    /// <param name="payload">The JSON-serialized event</param>
    /// <param name="cancellationToken">Cancellation token</param>
    Task DispatchAsync(string eventType, string payload, CancellationToken cancellationToken = default);
}
