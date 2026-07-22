using Microsoft.Extensions.Compliance.Redaction;

namespace FamilyOs.Kernel.Shared.Compliance;

/// <summary>
/// Redactor for <see cref="WowDataTaxonomy.Sensitive"/>: keeps the first 8 characters of the value
/// and replaces the remainder with the ellipsis character so operators can still grep for the prefix.
/// </summary>
public sealed class TruncatingRedactor : Redactor
{
    private const int PrefixLength = 8;
    private const string Ellipsis = "…";

    public override int GetRedactedLength(ReadOnlySpan<char> input)
    {
        if (input.IsEmpty) return 0;
        return input.Length <= PrefixLength ? input.Length : PrefixLength + Ellipsis.Length;
    }

    public override int Redact(ReadOnlySpan<char> source, Span<char> destination)
    {
        if (source.IsEmpty) return 0;

        if (source.Length <= PrefixLength)
        {
            source.CopyTo(destination);
            return source.Length;
        }

        source.Slice(0, PrefixLength).CopyTo(destination);
        Ellipsis.AsSpan().CopyTo(destination.Slice(PrefixLength));
        return PrefixLength + Ellipsis.Length;
    }
}
