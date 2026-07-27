namespace FamilyOs.Kernel.Shared.Outbox;

/// <summary>
/// NULL OBJECT PATTERN for Outbox Unit of Work
///
/// The NULL OBJECT PATTERN provides a "do nothing" implementation
/// of an interface, eliminating the need for null checks.
///
/// WHY NullOutboxUnitOfWork?
/// In UNIT TESTS, we use in-memory fake repositories that don't need
/// real transaction management or outbox persistence. Instead of:
/// - Using null and adding null checks everywhere
/// - Creating complex mock objects
///
/// We use NullOutboxUnitOfWork which simply executes the work without
/// any transaction wrapping or outbox insertion. This keeps tests simple and focused.
///
/// USAGE IN TESTS:
///   var useCase = new ComputeFundCallUseCase(
///       fakeRepository,
///       fakeFiscalYearRepository,
///       fakeSharesProvider,
///       new NullOutboxUnitOfWork()  // No real transactions or outbox needed
///   );
///
/// CLEAN ARCHITECTURE BENEFIT:
/// The Use Case doesn't know (or care) whether it's running with:
/// - EfCoreOutboxUnitOfWork (real transactions + outbox in production)
/// - NullOutboxUnitOfWork (no-op in tests)
///
/// This is POLYMORPHISM in action - same interface, different behaviors.
/// </summary>
public sealed class NullOutboxUnitOfWork : IOutboxUnitOfWork
{

    /// <summary>
    /// Simply executes the work without any transaction management.
    /// In-memory repositories don't need transactions or outbox.
    /// </summary>
    public async Task ExecuteAsync(Func<Task> work, CancellationToken cancellationToken = default)
    {
        await work();
    }

    /// <summary>
    /// Simply executes the work and returns the result.
    /// No transaction wrapping needed for in-memory operations.
    /// </summary>
    public async Task<T> ExecuteAsync<T>(Func<Task<T>> work, CancellationToken cancellationToken = default)
    {
        return await work();
    }

    /// <summary>
    /// No-op: In tests, we don't need to track aggregates for outbox.
    /// The domain events remain on the aggregate for test assertions.
    /// </summary>
    public void Track<TId>(AggregateRoot<TId> aggregate) where TId : notnull
    {
        // No operation needed for tracking in NullOutboxUnitOfWork
    }
}
