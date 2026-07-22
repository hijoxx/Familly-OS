using FluentAssertions;
using Microsoft.Extensions.Compliance.Redaction;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using FamilyOs.Kernel.Shared.Compliance;
using Xunit;

namespace FamilyOs.Kernel.Shared.UnitTests.Compliance;

public sealed class ComplianceServiceCollectionExtensionsTests
{
    private static IConfiguration Config(string? hmacKey)
    {
        var values = new Dictionary<string, string?>();
        if (hmacKey is not null)
            values[ComplianceServiceCollectionExtensions.HmacKeyConfigPath] = hmacKey;
        return new ConfigurationBuilder().AddInMemoryCollection(values).Build();
    }

    [Fact]
    public void Should_Throw_When_HmacKeyMissing()
    {
        ((Action)(() => new ServiceCollection().AddWowRedaction(Config(null))))
            .Should().Throw<InvalidOperationException>();
    }

    [Fact]
    public void Should_Throw_When_HmacKeyBlank()
    {
        ((Action)(() => new ServiceCollection().AddWowRedaction(Config("   "))))
            .Should().Throw<InvalidOperationException>();
    }

    [Fact]
    public void Should_Throw_When_HmacKeyNotBase64()
    {
        ((Action)(() => new ServiceCollection().AddWowRedaction(Config("not valid base64!!!"))))
            .Should().Throw<InvalidOperationException>();
    }

    [Fact]
    public void Should_RegisterRedactorProvider_When_HmacKeyValid()
    {
        var validKey = Convert.ToBase64String(new byte[64]);
        var services = new ServiceCollection();

        services.AddWowRedaction(Config(validKey));

        services.BuildServiceProvider().GetService<IRedactorProvider>().Should().NotBeNull();
    }
}
