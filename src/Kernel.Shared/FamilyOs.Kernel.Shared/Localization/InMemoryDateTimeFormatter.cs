namespace FamilyOs.Kernel.Shared.Localization;

/// <summary>
/// In-memory implementation of IDateTimeFormatter using CultureInfo.
/// </summary>
public sealed class InMemoryDateTimeFormatter : IDateTimeFormatter
{
    public Locale CurrentLocale { get; set; } = Locale.Default;

    public string Format(DateOnly date)
    {
        return date.ToString("d MMMM yyyy", CurrentLocale.Culture);
    }

    public string FormatShort(DateOnly date)
    {
        return date.ToString("d", CurrentLocale.Culture);
    }
}
