using Microsoft.Extensions.Compliance.Classification;

namespace FamilyOs.Kernel.Shared.Compliance;

/// <summary>
/// Wow's data classification taxonomy used by the redaction pipeline.
/// Three classes, each backed by a distinct redactor registered in <see cref="ComplianceServiceCollectionExtensions"/>.
/// </summary>
public static class WowDataTaxonomy
{
    /// <summary>Name of the taxonomy. Reuse for every <see cref="DataClassification"/> we declare here.</summary>
    public const string TaxonomyName = nameof(WowDataTaxonomy);

    /// <summary>
    /// Authentication-grade secrets: passwords, OAuth tokens, refresh tokens, JWT keys, MFA secrets,
    /// recovery codes, OAuth `code`. Fully erased (<c>***</c>) by the redactor.
    /// </summary>
    public static DataClassification Secret { get; } = new(TaxonomyName, nameof(Secret));

    /// <summary>
    /// Personally identifiable data: email, phone, battletag, display name, bio, IP address, user-agent.
    /// HMAC-hashed so logs can correlate across events without leaking the value.
    /// </summary>
    public static DataClassification Pii { get; } = new(TaxonomyName, nameof(Pii));

    /// <summary>
    /// Internal-but-sensitive identifiers: session JTI, device fingerprint, opaque cross-BC IDs.
    /// Truncated to the first 8 characters so operators can still grep without seeing the full value.
    /// </summary>
    public static DataClassification Sensitive { get; } = new(TaxonomyName, nameof(Sensitive));
}
