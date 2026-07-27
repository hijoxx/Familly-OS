using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Options;

namespace FamilyOs.Kernel.Shared.Providers.Email;

/// <summary>
/// Default HTML renderer that wraps a translated plain text body in a responsive,
/// inline-styled layout suitable for transactional emails.
///
/// Block detection rules (applied to the plain text body):
///   - blank-line separated chunks become block elements
///   - chunks where every line starts with "• " or "- " become &lt;ul&gt; lists
///   - single-line chunks immediately preceded by a chunk ending with ":" are
///     rendered as a highlighted code box (used for tokens)
///   - everything else becomes a &lt;p&gt; paragraph with line breaks preserved
/// </summary>
public sealed partial class DefaultHtmlEmailTemplateRenderer(IOptions<EmailRendererOptions> options) : IEmailTemplateRenderer
{
    private readonly EmailRendererOptions _options = options.Value;

    public string RenderHtml(string subject, string plainTextBody)
    {
        var content = BuildContent(plainTextBody);
        return BuildLayout(subject, content);
    }

    private string BuildLayout(string subject, string content) =>
        $$"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>{{HtmlEncode(subject)}}</title>
        </head>
        <body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:#f4f6f8;padding:32px 16px;">
                <tr>
                    <td align="center">
                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="max-width:600px;background-color:#ffffff;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,0.06);overflow:hidden;">
                            <tr>
                                <td style="background-color:{{_options.BrandColor}};padding:24px 32px;">
                                    <h1 style="margin:0;font-size:20px;font-weight:600;color:#ffffff;letter-spacing:0.5px;">{{HtmlEncode(_options.BrandName)}}</h1>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding:32px;font-size:15px;line-height:1.6;color:#1f2937;">
        {{content}}
                                </td>
                            </tr>
                            <tr>
                                <td style="padding:20px 32px;background-color:#f9fafb;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;text-align:center;">
                                    {{HtmlEncode(_options.FooterText)}}
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
        </html>
        """;

    private static string BuildContent(string plainTextBody)
    {
        var normalized = plainTextBody.Replace("\r\n", "\n").Trim('\n');
        var chunks = BlankLineSeparator().Split(normalized);
        var output = new StringBuilder();

        for (var i = 0; i < chunks.Length; i++)
        {
            var chunk = chunks[i].Trim('\n');
            if (string.IsNullOrWhiteSpace(chunk)) continue;

            if (TryRenderList(chunk, output)) continue;
            if (TryRenderTokenBox(chunks, i, output)) continue;

            RenderParagraph(chunk, output);
        }

        return output.ToString();
    }

    private static bool TryRenderList(string chunk, StringBuilder output)
    {
        var lines = chunk.Split('\n');
        if (!lines.All(l => ListItemPrefix().IsMatch(l.TrimStart()))) return false;

        output.AppendLine("                                <ul style=\"margin:0 0 16px 0;padding-left:20px;\">");
        foreach (var line in lines)
        {
            var item = ListItemPrefix().Replace(line.TrimStart(), string.Empty);
            output.AppendLine($"                                    <li style=\"margin-bottom:6px;\">{HtmlEncode(item)}</li>");
        }
        output.AppendLine("                                </ul>");
        return true;
    }

    private static bool TryRenderTokenBox(string[] chunks, int index, StringBuilder output)
    {
        if (index == 0) return false;
        var previous = chunks[index - 1].TrimEnd('\n', ' ');
        if (!previous.EndsWith(':')) return false;

        var current = chunks[index].Trim('\n');
        if (current.Contains('\n')) return false; // multi-line is not a token

        output.AppendLine($"                                <div style=\"margin:0 0 16px 0;padding:14px 18px;background-color:#f3f4f6;border-radius:8px;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:14px;word-break:break-all;color:#111827;\">{HtmlEncode(current)}</div>");
        return true;
    }

    private static void RenderParagraph(string chunk, StringBuilder output)
    {
        var encoded = Linkify(HtmlEncode(chunk)).Replace("\n", "<br>");
        output.AppendLine($"                                <p style=\"margin:0 0 16px 0;\">{encoded}</p>");
    }

    // Turns absolute http(s) URLs into clickable anchors. Runs on already
    // HTML-encoded text, so the matched URL (e.g. "...?token=x&amp;return_url=y")
    // is a valid attribute value as-is and the display text stays escaped.
    private static string Linkify(string encoded) =>
        UrlPattern().Replace(
            encoded,
            m => $"<a href=\"{m.Value}\" style=\"color:#2563eb;\">{m.Value}</a>");

    private static string HtmlEncode(string value) => WebUtility.HtmlEncode(value);

    [GeneratedRegex(@"\n\s*\n")]
    private static partial Regex BlankLineSeparator();

    [GeneratedRegex(@"^[•\-\*]\s+")]
    private static partial Regex ListItemPrefix();

    [GeneratedRegex(@"https?://[^\s<]+")]
    private static partial Regex UrlPattern();
}

public sealed class EmailRendererOptions
{
    public const string SectionName = "Email:Renderer";

    public string BrandName { get; set; } = "FamilyOs";
    public string BrandColor { get; set; } = "#0f172a";
    public string FooterText { get; set; } = "© FamilyOs — This is an automated message.";
}
