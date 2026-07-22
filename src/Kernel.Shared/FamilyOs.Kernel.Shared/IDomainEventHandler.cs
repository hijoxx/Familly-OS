namespace FamilyOs.Kernel.Shared;

/// <summary>
/// CONTRACT: Domain Event Handler
///
/// Defines the contract for handling domain events in a Saga/Choreography.
/// Event handlers subscribe to specific event types and react accordingly.
///
/// CHOREOGRAPHY PATTERN:
/// In a choreography-based Saga, event handlers are the "glue" that connects
/// bounded contexts. Each context publishes events and subscribes to events
/// from other contexts via handlers.
///
/// IMPLEMENTATION:
/// - Handlers are typically registered with an event dispatcher/bus
/// - The dispatcher routes events to the appropriate handlers
/// - Handlers invoke use cases to perform the actual business logic
///
/// EXAMPLE:
/// public class FundCallComputedHandler : IDomainEventHandler&lt;FundCallComputed&gt;
/// {
///     public async Task HandleAsync(FundCallComputed @event, CancellationToken ct)
///     {
///         await _useCase.ExecuteAsync(@event.FundCallId, ...);
///     }
/// }
/// </summary>
/// <typeparam name="TEvent">The type of domain event this handler processes</typeparam>
public interface IDomainEventHandler<in TEvent> where TEvent : IDomainEvent
{
    /// <summary>
    /// Handles the domain event.
    /// </summary>
    /// <param name="domainEvent">The event to handle</param>
    /// <param name="cancellationToken">Cancellation token</param>
    Task HandleAsync(TEvent domainEvent, CancellationToken cancellationToken = default);
}
