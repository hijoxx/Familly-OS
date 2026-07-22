using Microsoft.Extensions.Compliance.Classification;

namespace FamilyOs.Kernel.Shared.Compliance;

/// <summary>
/// Marks a property as a Wow <see cref="WowDataTaxonomy.Sensitive"/>:
/// session JTI, device fingerprint, internal IDs that should not leak verbatim.
/// Truncated to the first 8 characters when emitted through a <c>[LoggerMessage]</c> +
/// <c>[LogProperties]</c> callsite.
/// </summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field | AttributeTargets.Parameter, AllowMultiple = false)]
public sealed class SensitiveAttribute() : DataClassificationAttribute(WowDataTaxonomy.Sensitive);
