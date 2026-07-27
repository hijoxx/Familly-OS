using FluentAssertions;
using Microsoft.Extensions.Options;
using FamilyOs.Kernel.Shared.Providers.Email;

namespace FamilyOs.Kernel.Shared.UnitTests.Providers.Email;

public sealed class DefaultHtmlEmailTemplateRendererTests
{
    private readonly DefaultHtmlEmailTemplateRenderer _renderer =
        new(Options.Create(new EmailRendererOptions()));

    [Fact]
    public void Should_RenderClickableAnchor_When_BodyContainsUrl()
    {
        const string url = "https://sso.familyos.example/auth/callback?token=abc&return_url=https://app.familyos.example/auth/callback";

        var html = _renderer.RenderHtml("Sign in", $"Click the link below:\n{url}");

        const string encoded = "https://sso.familyos.example/auth/callback?token=abc&amp;return_url=https://app.familyos.example/auth/callback";
        html.Should().Contain($"<a href=\"{encoded}\"");
        html.Should().Contain($">{encoded}</a>");
    }

    [Fact]
    public void Should_NotProduceAnchor_When_BodyHasNoUrl()
    {
        var html = _renderer.RenderHtml("Hello", "Just a plain paragraph with no link.");

        html.Should().NotContain("<a href");
    }
}
