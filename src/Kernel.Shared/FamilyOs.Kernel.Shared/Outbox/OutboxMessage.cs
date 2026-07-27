namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// OUTBOX MESSAGE: Stores domain events for reliable delivery.
///
/// The OUTBOX PATTERN ensures reliable event publishing:
/// 1. When saving an aggregate, its events are inserted into the outbox table
/// 2. Both operations happen in the SAME TRANSACTION
/// 3. A background processor polls the outbox and publishes events
/// 4. After successful publish, messages are marked as processed
///
/// WHY OUTBOX?
/// ═══════════
/// Without outbox (dangerous):
///   transaction.Begin();
///   db.SaveChanges();      // ✓ Aggregate saved
///   transaction.Commit();
///   messageBus.Publish();  // ✗ What if this fails? Event lost!
///
/// With outbox (safe):
///   transaction.Begin();
///   db.SaveChanges();           // ✓ Aggregate saved
///   db.OutboxMessages.Add(...); // ✓ Event stored in same transaction
///   transaction.Commit();       // Both committed atomically
///
///   // Later, OutboxProcessor:
///   foreach (msg in outbox.GetPending())
///       messageBus.Publish(msg);  // Can retry if fails
///       msg.MarkAsProcessed();
///
/// SCHEMA ISOLATION:
/// Each bounded context has its own outbox table in its own schema.
/// This maintains context boundaries even at the database level.
/// </summary>
public sealed class OutboxMessage
{
    /// <summary>
    /// Unique identifier for this outbox message.
    /// </summary>
    public Guid Id { get; private set; }

    /// <summary>
    /// The domain event ID (for correlation and idempotency).
    /// </summary>
    public Guid EventId { get; private set; }

    /// <summary>
    /// The fully qualified type name of the event.
    /// Used for deserialization: "CallForFundsContext.BusinessLogic.Models.FundCallComputed"
    /// </summary>
    public string EventType { get; private set; } = null!;

    /// <summary>
    /// The serialized event payload (JSON).
    /// </summary>
    public string Payload { get; private set; } = null!;

    /// <summary>
    /// When the message was created (inserted into outbox).
    /// </summary>
    public DateTime CreatedAt { get; private set; }

    /// <summary>
    /// When the message was successfully processed (published to bus).
    /// Null if not yet processed.
    /// </summary>
    public DateTime? ProcessedAt { get; private set; }

    /// <summary>
    /// Number of processing attempts (for retry logic).
    /// </summary>
    public int RetryCount { get; private set; }

    /// <summary>
    /// Last error message if processing failed.
    /// </summary>
    public string? LastError { get; private set; }

    private OutboxMessage() { } // EF Core

    /// <summary>
    /// Creates a new outbox message from a domain event.
    /// </summary>
    public static OutboxMessage FromDomainEvent(IDomainEvent domainEvent, string serializedPayload, DateTime createdAt)
    {
        return new OutboxMessage
        {
            Id = Guid.NewGuid(),
            EventId = domainEvent.EventId,
            EventType = domainEvent.GetType().AssemblyQualifiedName!,
            Payload = serializedPayload,
            CreatedAt = createdAt,
            ProcessedAt = null,
            RetryCount = 0,
            LastError = null
        };
    }

    /// <summary>
    /// Marks the message as successfully processed.
    /// </summary>
    public void MarkAsProcessed(DateTime processedAt)
    {
        ProcessedAt = processedAt;
    }

    /// <summary>
    /// Records a failed processing attempt.
    /// </summary>
    public void RecordFailure(string error)
    {
        RetryCount++;
        LastError = error;
    }

    public OutboxMessageSnapshot ToSnapshot() => new(
        Id, EventId, EventType, Payload, CreatedAt, ProcessedAt, RetryCount, LastError);

    /// <summary>
    /// Reconstitutes an OutboxMessage from a persistence snapshot. No side effects.
    /// </summary>
    public static OutboxMessage FromSnapshot(OutboxMessageSnapshot snapshot) => new()
    {
        Id = snapshot.Id,
        EventId = snapshot.EventId,
        EventType = snapshot.EventType,
        Payload = snapshot.Payload,
        CreatedAt = snapshot.CreatedAt,
        ProcessedAt = snapshot.ProcessedAt,
        RetryCount = snapshot.RetryCount,
        LastError = snapshot.LastError,
    };
}

public sealed record OutboxMessageSnapshot(
    Guid Id,
    Guid EventId,
    string EventType,
    string Payload,
    DateTime CreatedAt,
    DateTime? ProcessedAt,
    int RetryCount,
    string? LastError);
