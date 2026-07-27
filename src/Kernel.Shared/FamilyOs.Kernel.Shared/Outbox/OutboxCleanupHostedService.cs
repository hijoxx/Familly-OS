using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// BACKGROUND SERVICE: Outbox Cleanup
///
/// Periodically deletes processed outbox messages older than the configured
/// retention window. Runs alongside (but independently of) OutboxProcessor.
///
/// SCOPED DEPENDENCIES:
/// Resolves IOutboxRepository and ICurrentDateTimeProvider from a per-iteration
/// scope, so the DbContext lifetime stays short.
/// </summary>
/// <param name="scopeFactory">Factory for creating DI scopes</param>
/// <param name="logger">Structured logger</param>
/// <param name="cleanupInterval">How often to run cleanup (e.g. once a day)</param>
/// <param name="retention">Age threshold; processed messages older than this are deleted</param>
/// <param name="contextKey">Optional key for keyed services (multi-context setups)</param>
public sealed class OutboxCleanupHostedService(
    IServiceScopeFactory scopeFactory,
    ILogger<OutboxCleanupHostedService> logger,
    TimeSpan cleanupInterval,
    TimeSpan retention,
    string? contextKey = null) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await Task.Yield();

        logger.LogInformation(
            "Outbox cleanup starting. Context={Context} Interval={Interval} Retention={Retention}",
            contextKey ?? "default", cleanupInterval, retention);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await RunCleanupAsync(stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogError(ex, "Outbox cleanup iteration failed. Context={Context}", contextKey ?? "default");
            }

            try
            {
                await Task.Delay(cleanupInterval, stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }
        }

        logger.LogInformation("Outbox cleanup stopped. Context={Context}", contextKey ?? "default");
    }

    private async Task RunCleanupAsync(CancellationToken cancellationToken)
    {
        using var scope = scopeFactory.CreateScope();

        var outboxRepository = contextKey is null
            ? scope.ServiceProvider.GetRequiredService<IOutboxRepository>()
            : scope.ServiceProvider.GetRequiredKeyedService<IOutboxRepository>(contextKey);

        var clock = scope.ServiceProvider.GetRequiredService<ICurrentDateTimeProvider>();

        var cleanup = new OutboxCleanup(outboxRepository, clock);
        var deleted = await cleanup.RunAsync(retention, cancellationToken);

        if (deleted > 0)
        {
            logger.LogInformation("Outbox cleanup deleted {DeletedCount} messages. Context={Context}",
                deleted, contextKey ?? "default");
        }
    }
}
