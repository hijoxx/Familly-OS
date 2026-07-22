using Microsoft.Extensions.Logging;

namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// OUTBOX PROCESSOR: Polls and dispatches events from the outbox.
///
/// This is the "worker" that ensures events are eventually delivered.
/// Each bounded context runs its own OutboxProcessor for its schema.
///
/// PROCESSING FLOW:
/// ═════════════════
/// ┌─────────────────┐
/// │  OutboxProcessor│
/// │  (background)   │
/// └────────┬────────┘
///          │ polls every N seconds
///          ▼
/// ┌─────────────────┐
/// │  Outbox Table   │
/// │  (pending msgs) │
/// └────────┬────────┘
///          │ foreach message
///          ▼
/// ┌─────────────────┐
/// │ IEventDispatcher│
/// │                 │
/// │  - In-memory OR │
/// │  - RabbitMQ     │
/// └────────┬────────┘
///          │ on success
///          ▼
/// ┌─────────────────┐
/// │ Mark processed  │
/// └─────────────────┘
///
/// RELIABILITY:
/// - If dispatch fails, message stays in outbox (retry later)
/// - RetryCount tracks attempts
/// - MaxRetries prevents infinite loops (dead letter)
/// - ProcessedAt marks successful delivery
///
/// DEPLOYMENT:
/// Run as a BackgroundService in ASP.NET Core:
///   services.AddHostedService&lt;OutboxProcessorHostedService&gt;();
/// </summary>
public sealed class OutboxProcessor(
    IOutboxRepository outboxRepository,
    IEventDispatcher eventDispatcher,
    ICurrentDateTimeProvider clock,
    ILogger<OutboxProcessor> logger)
{
    /// <summary>
    /// Processes a batch of pending outbox messages.
    ///
    /// Called periodically by a background service.
    /// Returns the number of successfully processed messages.
    /// </summary>
    public async Task<int> ProcessBatchAsync(
        int batchSize = 100,
        int maxRetries = 3,
        CancellationToken cancellationToken = default)
    {
        var messages = await outboxRepository.GetPendingAsync(
            batchSize, maxRetries, cancellationToken);

        var processedCount = 0;

        foreach (var message in messages)
        {
            if (cancellationToken.IsCancellationRequested)
                break;

            try
            {
                await eventDispatcher.DispatchAsync(
                    message.EventType,
                    message.Payload,
                    cancellationToken);

                message.MarkAsProcessed(clock.UtcNow);
                await outboxRepository.UpdateAsync(message, cancellationToken);

                processedCount++;
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                message.RecordFailure(ex.Message);
                await outboxRepository.UpdateAsync(message, cancellationToken);

                logger.LogError(ex,
                    "Outbox dispatch failed. MessageId={MessageId} EventType={EventType} RetryCount={RetryCount}",
                    message.Id, message.EventType, message.RetryCount);
            }
        }

        return processedCount;
    }
}
