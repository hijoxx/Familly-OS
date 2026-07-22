namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// SECONDARY PORT: Outbox Repository
///
/// Provides operations for the outbox table.
/// Each bounded context implements this for its own schema.
/// </summary>
public interface IOutboxRepository
{
    /// <summary>
    /// Adds a message to the outbox (called within the same transaction as aggregate save).
    /// </summary>
    Task AddAsync(OutboxMessage message, CancellationToken cancellationToken = default);

    /// <summary>
    /// Gets unprocessed messages for dispatch (called by OutboxProcessor).
    /// Orders by CreatedAt to ensure FIFO processing.
    /// </summary>
    /// <param name="batchSize">Maximum number of messages to retrieve</param>
    /// <param name="maxRetries">Skip messages that exceeded retry limit</param>
    Task<IReadOnlyList<OutboxMessage>> GetPendingAsync(
        int batchSize = 100,
        int maxRetries = 3,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Updates a message (after processing or failure).
    /// </summary>
    Task UpdateAsync(OutboxMessage message, CancellationToken cancellationToken = default);

    /// <summary>
    /// Deletes processed messages whose ProcessedAt is strictly older than the given cutoff.
    /// Unprocessed messages (ProcessedAt == null) are never deleted — they are kept for
    /// retry or post-mortem inspection.
    /// </summary>
    /// <returns>Number of messages deleted.</returns>
    Task<int> DeleteProcessedBeforeAsync(DateTime cutoffUtc, CancellationToken cancellationToken = default);
}
