using FamilyOs.Kernel.Shared.Providers;

namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// ENHANCED UNIT OF WORK: Supports Outbox Pattern
///
/// Extends the basic IUnitOfWork to:
/// 1. Track aggregates that are modified
/// 2. Collect domain events from those aggregates
/// 3. Insert events into the outbox table
/// 4. Commit everything in a single transaction
///
/// USAGE:
/// ══════
/// await unitOfWork.ExecuteAsync(async () => {
///     var fundCall = fiscalYear.ComputeNextFundCall(...);
///
///     unitOfWork.Track(fundCall);  // ◄── Register aggregate
///
///     await fundCallRepo.SaveAsync(fundCall);
/// });
/// // At commit time:
/// // 1. fundCall is saved to FundCalls table
/// // 2. FundCallComputed event is saved to Outbox table
/// // 3. Both in the SAME TRANSACTION
///
/// AFTER COMMIT:
/// The OutboxProcessor will poll the outbox and dispatch events.
/// </summary>
public interface IOutboxUnitOfWork : IUnitOfWork
{
    /// <summary>
    /// Registers an aggregate root for event collection.
    ///
    /// When ExecuteAsync commits, all domain events from tracked aggregates
    /// will be serialized and inserted into the outbox table.
    ///
    /// Events are then cleared from the aggregate to prevent duplicate publishing.
    /// </summary>
    /// <typeparam name="TId">The type of the aggregate's identifier</typeparam>
    /// <param name="aggregate">The aggregate root to track</param>
    void Track<TId>(AggregateRoot<TId> aggregate) where TId : notnull;
}
