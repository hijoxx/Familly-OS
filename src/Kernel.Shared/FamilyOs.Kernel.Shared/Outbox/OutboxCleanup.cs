namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// OUTBOX CLEANUP: Deletes processed outbox messages older than a retention window.
///
/// Only messages with ProcessedAt != null are eligible — unprocessed messages
/// remain in the outbox so they can still be dispatched (or inspected after
/// exhausting retries).
///
/// DEPLOYMENT:
/// Driven by OutboxCleanupHostedService on a daily cadence (typical).
/// </summary>
public sealed class OutboxCleanup(
    IOutboxRepository outboxRepository,
    ICurrentDateTimeProvider clock)
{
    public Task<int> RunAsync(TimeSpan retention, CancellationToken cancellationToken = default)
    {
        var cutoff = clock.UtcNow - retention;
        return outboxRepository.DeleteProcessedBeforeAsync(cutoff, cancellationToken);
    }
}
