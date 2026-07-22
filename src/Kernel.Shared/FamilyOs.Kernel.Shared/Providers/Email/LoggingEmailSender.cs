using Microsoft.Extensions.Logging;
using WowGeneratedLogs;

namespace FamilyOs.Kernel.Shared.Providers.Email;

/// <summary>
/// Development fallback that logs emails instead of sending them.
/// Replace with a real provider (e.g. Resend) in production.
/// </summary>
public sealed class LoggingEmailSender(ILogger<LoggingEmailSender> logger) : IEmailSender
{
    public Task SendAsync(EmailSettings settings, Email email)
    {
        if (logger.IsEnabled(LogLevel.Information))
        {
            var to = string.Join(", ", settings.To.Select(Format));
            var from = Format(settings.From);
            var body = email.PlainTextContent ?? email.HtmlContent ?? string.Empty;

            LoggingEmailLogs.Simulated(logger, from, to, email.Subject, body);
        }

        return Task.CompletedTask;
    }

    private static string Format(EmailAddress address) =>
        string.IsNullOrWhiteSpace(address.Name)
            ? address.Address
            : $"{address.Name} <{address.Address}>";
}
