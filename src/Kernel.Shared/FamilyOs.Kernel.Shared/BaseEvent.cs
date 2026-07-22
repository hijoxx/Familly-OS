namespace FamilyOs.Kernel.Shared;

/// <summary>
/// Base class for domain events in Cantabile.
/// Implements IDomainEvent from FamilyOs.Kernel.Shared for consistency.
/// </summary>
public abstract class BaseEvent : IDomainEvent
{
    public Guid EventId { get; } = Guid.NewGuid();
    public DateTime OccurredOn { get; } = DateTime.UtcNow;
}
