using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// BACKGROUND SERVICE: Outbox Processor
///
/// Polls the outbox table every N seconds and dispatches pending events.
/// This ensures eventual delivery of domain events even if the initial
/// dispatch fails or the process crashes.
///
/// DEPLOYMENT:
/// Register in Program.cs:
///   services.AddHostedService&lt;OutboxProcessorHostedService&gt;();
///
/// CONFIGURATION:
/// The polling interval can be configured via constructor parameter.
/// Default is 5 seconds for responsive event delivery.
///
/// SCOPED DEPENDENCIES:
/// Uses IServiceScopeFactory to create scopes for each processing batch.
/// This is required because DbContext is scoped, not singleton.
/// </summary>
/// <param name="scopeFactory">Factory for creating DI scopes</param>
/// <param name="loggerFactory">Logger factory for structured logging</param>
/// <param name="pollingInterval">How often to check for pending messages</param>
/// <param name="contextKey">Optional key for keyed services (e.g., "approval")</param>
public sealed class OutboxProcessorHostedService(
    IServiceScopeFactory scopeFactory,
    ILoggerFactory loggerFactory,
    TimeSpan pollingInterval,
    string? contextKey = null) : BackgroundService
{
    private readonly ILogger<OutboxProcessorHostedService> _logger =
        loggerFactory.CreateLogger<OutboxProcessorHostedService>();

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Yield to allow the application to start before processing
        await Task.Yield();

        _logger.LogInformation("Outbox background service starting. Context={Context}", contextKey ?? "default");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessOutboxAsync(stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                // Log but don't crash - retry on next interval
                _logger.LogError(ex, "Outbox processing iteration failed. Context={Context}", contextKey ?? "default");
            }

            try
            {
                await Task.Delay(pollingInterval, stoppingToken);
            }
            catch (OperationCanceledException)
            {
                // Shutdown requested, exit gracefully
                break;
            }
        }

        _logger.LogInformation("Outbox background service stopped. Context={Context}", contextKey ?? "default");
    }

    private async Task ProcessOutboxAsync(CancellationToken cancellationToken)
    {
        using var scope = scopeFactory.CreateScope();

        var outboxRepository = contextKey is null
            ? scope.ServiceProvider.GetRequiredService<IOutboxRepository>()
            : scope.ServiceProvider.GetRequiredKeyedService<IOutboxRepository>(contextKey);

        var eventDispatcher = contextKey is null
            ? scope.ServiceProvider.GetRequiredService<IEventDispatcher>()
            : scope.ServiceProvider.GetRequiredKeyedService<IEventDispatcher>(contextKey);

        var clock = scope.ServiceProvider.GetRequiredService<ICurrentDateTimeProvider>();
        var processorLogger = loggerFactory.CreateLogger<OutboxProcessor>();

        var processor = new OutboxProcessor(outboxRepository, eventDispatcher, clock, processorLogger);
        var processedCount = await processor.ProcessBatchAsync(cancellationToken: cancellationToken);

        if (processedCount > 0)
        {
            _logger.LogInformation("Outbox processed {ProcessedCount} messages. Context={Context}",
                processedCount, contextKey ?? "default");
        }
    }
}
