using Microsoft.Extensions.Compliance.Classification;

namespace FamilyOs.Kernel.Shared.Compliance;

/// <summary>
/// Marks a property as a <see cref="DataTaxonomy.Secret"/>:
/// passwords, OAuth tokens, refresh tokens, JWT keys, MFA secrets, recovery codes, OAuth `code`.
/// Fully redacted (<c>***</c>) when emitted through a <c>[LoggerMessage]</c> + <c>[LogProperties]</c>
/// callsite.
/// </summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field | AttributeTargets.Parameter, AllowMultiple = false)]
public sealed class SecretAttribute() : DataClassificationAttribute(DataTaxonomy.Secret);
