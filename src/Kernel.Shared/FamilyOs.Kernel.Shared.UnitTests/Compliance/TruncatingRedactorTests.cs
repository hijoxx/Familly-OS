using FamilyOs.Kernel.Shared.Compliance;

namespace FamilyOs.Kernel.Shared.UnitTests.Compliance;

public sealed class TruncatingRedactorTests
{
    [Fact]
    public void Should_Truncate_When_InputLongerThanEightChars()
    {
        var redactor = new TruncatingRedactor();
        var output = redactor.Redact("supersecrettokenvalue");

        output.Should().Be("supersec…");
    }

    [Fact]
    public void Should_PassThrough_When_InputAtMostEightChars()
    {
        var redactor = new TruncatingRedactor();

        redactor.Redact("short").Should().Be("short");
        redactor.Redact("eightch_").Should().Be("eightch_");
    }

    [Fact]
    public void Should_ReturnEmpty_When_InputEmpty()
    {
        var redactor = new TruncatingRedactor();

        redactor.Redact(string.Empty).Should().Be(string.Empty);
    }

    [Fact]
    public void Should_ReportCorrectRedactedLength()
    {
        var redactor = new TruncatingRedactor();

        redactor.GetRedactedLength("supersecrettokenvalue").Should().Be(9);
        redactor.GetRedactedLength("short").Should().Be(5);
        redactor.GetRedactedLength(string.Empty).Should().Be(0);
    }
}
