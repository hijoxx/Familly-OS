namespace FamilyOs.Kernel.Shared.Providers;

/// <summary>
/// UNIT OF WORK PATTERN (Secondary Port)
///
/// The Unit of Work pattern:
/// 1. Maintains a list of objects affected by a business transaction
/// 2. Coordinates writing out changes as a single atomic operation
/// 3. Ensures data consistency across multiple repository operations
///
/// WHY UNIT OF WORK?
/// Without it, each repository.Save() would commit immediately:
///   await fiscalYearRepo.SaveAsync(fiscalYear);  // Commit 1
///   await fundCallRepo.SaveAsync(fundCall);      // Commit 2 (what if this fails?)
///
/// With Unit of Work, all changes commit together:
///   await unitOfWork.ExecuteAsync(async () => {
///       await fiscalYearRepo.SaveAsync(fiscalYear);
///       await fundCallRepo.SaveAsync(fundCall);
///   });  // Single atomic commit
///
/// CLEAN ARCHITECTURE PERSPECTIVE:
/// - This interface is a SECONDARY PORT (driven port)
/// - It lives in the Hexagon (business logic layer)
/// - The actual implementation (EfCoreUnitOfWork) is a SECONDARY ADAPTER
/// - Use Cases depend on this interface, not on concrete implementations
///
/// This follows the DEPENDENCY INVERSION PRINCIPLE:
/// High-level modules (Use Cases) don't depend on low-level modules (EF Core)
/// Both depend on abstractions (this interface)
/// </summary>
public interface IUnitOfWork
{
    /// <summary>
    /// Executes a unit of work that doesn't return a value.
    /// All database operations within the work delegate are committed atomically.
    ///
    /// Example:
    ///   await unitOfWork.ExecuteAsync(async () => {
    ///       await repository.SaveAsync(entity);
    ///   });
    /// </summary>
    Task ExecuteAsync(Func<Task> work, CancellationToken cancellationToken = default);

    /// <summary>
    /// Executes a unit of work that returns a value.
    /// All database operations within the work delegate are committed atomically.
    ///
    /// Example:
    ///   var result = await unitOfWork.ExecuteAsync(async () => {
    ///       await repository.SaveAsync(entity);
    ///       return entity.Id;
    ///   });
    /// </summary>
    Task<T> ExecuteAsync<T>(Func<Task<T>> work, CancellationToken cancellationToken = default);
}
