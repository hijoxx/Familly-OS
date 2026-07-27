using Microsoft.Extensions.Logging;
using FamilyOs.Kernel.Shared.Compliance;

namespace GeneratedLogs;

// Declared in a top-level namespace, outside the `FamilyOs.Kernel.Shared.*` tree, so the
// LoggerMessage source generator's unqualified `FamilyOs.Kernel.Shared.Compliance.*Attribute`
// references for [Pii]/[Secret] resolve unambiguously from the generated code's scope.
internal static partial class LoggingEmailLogs
{
    [LoggerMessage(
        EventId = 8201,
        Level = LogLevel.Information,
        Message = "EMAIL (simulated) From={From} To={To} Subject={Subject} Body={Body}")]
    public static partial void Simulated(
        ILogger logger,
        [Pii] string from,
        [Pii] string to,
        string subject,
        [Secret] string body);
}
