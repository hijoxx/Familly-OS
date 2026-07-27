using System.Net;
using System.Text;
using Microsoft.Extensions.Logging;

namespace FamilyOs.Kernel.Shared.Providers.Email;

/// <summary>
/// Dev-only sink: writes each outgoing email to a folder on disk so a developer
/// can open the file and follow links (magic-link, verification, password
/// reset, ...) that would otherwise be redacted out of structured logs.
///
/// Activated when <c>Email:DevSinkPath</c> is configured. Files are named
/// <c>{utc-yyyyMMdd-HHmmss-fff}-{slug-of-recipient}.html</c>.
/// </summary>
public sealed class FileSystemEmailSender(string directory, ILogger<FileSystemEmailSender> logger) : IEmailSender
{
    private readonly string _directory = EnsureDirectory(directory);

    public async Task SendAsync(EmailSettings settings, Email email)
    {
        var recipient = settings.To.FirstOrDefault()?.Address ?? "unknown";
        var slug = Slug(recipient);
        var stamp = DateTime.UtcNow.ToString("yyyyMMdd-HHmmss-fff");
        var path = Path.Combine(_directory, $"{stamp}-{slug}.html");

        var sb = new StringBuilder();
        sb.AppendLine("<!doctype html>");
        sb.AppendLine("<html><head><meta charset=\"utf-8\"><title>")
          .Append(WebUtility.HtmlEncode(email.Subject))
          .AppendLine("</title></head><body>");
        sb.AppendLine($"<pre style=\"background:#eee;padding:8px;\">From: {WebUtility.HtmlEncode(Format(settings.From))}");
        sb.AppendLine($"To: {WebUtility.HtmlEncode(string.Join(", ", settings.To.Select(Format)))}");
        sb.AppendLine($"Subject: {WebUtility.HtmlEncode(email.Subject)}</pre>");
        sb.AppendLine("<hr/>");
        sb.AppendLine(email.HtmlContent ??
                      $"<pre>{WebUtility.HtmlEncode(email.PlainTextContent ?? string.Empty)}</pre>");
        sb.AppendLine("</body></html>");

        await File.WriteAllTextAsync(path, sb.ToString(), Encoding.UTF8);
        logger.LogInformation("Dev email written to {Path}", path);
    }

    private static string EnsureDirectory(string directory)
    {
        Directory.CreateDirectory(directory);
        return directory;
    }

    private static string Format(EmailAddress address) =>
        string.IsNullOrWhiteSpace(address.Name)
            ? address.Address
            : $"{address.Name} <{address.Address}>";

    private static string Slug(string value)
    {
        var chars = value.Select(c => char.IsLetterOrDigit(c) ? c : '-').ToArray();
        return new string(chars).Trim('-');
    }
}
