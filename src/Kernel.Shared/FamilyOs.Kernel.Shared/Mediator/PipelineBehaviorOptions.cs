namespace FamilyOs.Kernel.Shared.Mediator;

/// <summary>
/// Configuration for built-in pipeline behaviors. Bound from the
/// "Mediator:Pipeline" configuration section.
/// </summary>
public sealed class PipelineBehaviorOptions
{
    public const string SectionName = "Mediator:Pipeline";

    /// <summary>
    /// Use cases exceeding this duration emit a Warning log via SlowExecutionBehavior.
    /// Default: 500 ms.
    /// </summary>
    public TimeSpan SlowExecutionThreshold { get; set; } = TimeSpan.FromMilliseconds(500);
}
