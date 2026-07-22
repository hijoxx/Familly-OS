using Microsoft.Extensions.Compliance.Redaction;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace FamilyOs.Kernel.Shared.Compliance;

/// <summary>
/// Registers the Wow redaction stack on the DI container:
/// <list type="bullet">
///   <item><see cref="WowDataTaxonomy.Secret"/> → <see cref="ErasingRedactor"/> (<c>***</c>)</item>
///   <item><see cref="WowDataTaxonomy.Pii"/> → HMAC-SHA256 redactor (correlation-preserving)</item>
///   <item><see cref="WowDataTaxonomy.Sensitive"/> → <see cref="TruncatingRedactor"/> (first 8 chars + ellipsis)</item>
/// </list>
///
/// The HMAC key is read from <c>Compliance:HmacKey</c> and is required in every environment.
/// Dev environments must supply it via <c>appsettings.Development.json</c>; prod via the
/// configured secret store. Missing or non-base64 values throw at startup.
/// </summary>
public static class ComplianceServiceCollectionExtensions
{
    public const string HmacKeyConfigPath = "Compliance:HmacKey";

    public static IServiceCollection AddWowRedaction(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var hmacKey = ResolveHmacKey(configuration);

        services.AddRedaction(builder =>
        {
            builder.SetRedactor<ErasingRedactor>(WowDataTaxonomy.Secret);
            builder.SetRedactor<TruncatingRedactor>(WowDataTaxonomy.Sensitive);
            builder.SetHmacRedactor(options =>
            {
                options.Key = Convert.ToBase64String(hmacKey);
                options.KeyId = 1;
            }, WowDataTaxonomy.Pii);
        });

        return services;
    }

    private static byte[] ResolveHmacKey(IConfiguration configuration)
    {
        var configured = configuration[HmacKeyConfigPath];
        if (string.IsNullOrWhiteSpace(configured))
            throw new InvalidOperationException(
                $"{HmacKeyConfigPath} must be set to a base64-encoded value. " +
                "Generate one with `openssl rand -base64 64`. " +
                "Dev environments must provide the key in appsettings.Development.json.");

        try
        {
            return Convert.FromBase64String(configured);
        }
        catch (FormatException)
        {
            throw new InvalidOperationException(
                $"{HmacKeyConfigPath} is set but is not valid base64. " +
                "Generate one with `openssl rand -base64 64`.");
        }
    }
}
