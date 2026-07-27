using Microsoft.Extensions.Compliance.Classification;

namespace FamilyOs.Kernel.Shared.Compliance;

/// <summary>
/// Marks a property as a <see cref="DataTaxonomy.Pii"/>:
/// email, phone, display name, bio, IP address, user-agent.
/// HMAC-hashed (correlation-preserving) when emitted through a <c>[LoggerMessage]</c> +
/// <c>[LogProperties]</c> callsite.
/// </summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field | AttributeTargets.Parameter, AllowMultiple = false)]
public sealed class PiiAttribute() : DataClassificationAttribute(DataTaxonomy.Pii);
