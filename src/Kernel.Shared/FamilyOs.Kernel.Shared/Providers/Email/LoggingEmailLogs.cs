using Microsoft.Extensions.Logging;
using FamilyOs.Kernel.Shared.Compliance;

namespace WowGeneratedLogs;

// Declared outside the `Wow.*` namespace tree because the LoggerMessage source
// generator emits unqualified `FamilyOs.Kernel.Shared.Compliance.*Attribute` references
// for [Pii]/[Secret], which collide with the `FamilyOs.Kernel.Shared.Wow` namespace when
// resolved from any descendant scope.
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
