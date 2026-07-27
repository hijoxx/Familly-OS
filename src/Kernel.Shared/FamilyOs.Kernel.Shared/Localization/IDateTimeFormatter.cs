namespace FamilyOs.Kernel.Shared.Localization;

/// <summary>
/// Locale-aware date and time formatting.
/// </summary>
public interface IDateTimeFormatter
{
    /// <summary>
    /// Gets or sets the current locale for formatting.
    /// </summary>
    Locale CurrentLocale { get; set; }

    /// <summary>
    /// Formats a date in long format (e.g., "15 juin 2025" or "June 15, 2025").
    /// </summary>
    string Format(DateOnly date);

    /// <summary>
    /// Formats a date in short format (e.g., "15/06/2025" or "6/15/2025").
    /// </summary>
    string FormatShort(DateOnly date);
}
