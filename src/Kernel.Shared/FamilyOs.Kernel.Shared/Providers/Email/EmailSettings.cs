namespace FamilyOs.Kernel.Shared.Providers.Email;

public sealed record EmailSettings
{
    public required EmailAddress From { get; init; }
    public required List<EmailAddress> To { get; init; } = [];
    public List<EmailAddress> Cc { get; init; } = [];
    public List<EmailAddress> Bcc { get; init; } = [];
    public EmailAddress? ReplyTo { get; init; }
}

public sealed record EmailAddress(string Address, string? Name = null);
