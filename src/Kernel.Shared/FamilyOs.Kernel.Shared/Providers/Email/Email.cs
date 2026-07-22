namespace FamilyOs.Kernel.Shared.Providers.Email;

public sealed record Email
{
    public required string Subject { get; init; }
    public string? PlainTextContent { get; init; }
    public string? HtmlContent { get; init; }
    public List<EmailAttachment> Attachments { get; init; } = [];
}

public sealed record EmailAttachment
{
    public required string FileName { get; init; }
    public required byte[] Content { get; init; }
    public required string ContentType { get; init; }
    public string Disposition { get; init; } = "attachment";
    public string? ContentId { get; init; }
}
