using System.Globalization;

namespace FamilyOs.Kernel.Shared.Localization;

/// <summary>
/// Represents a supported locale/language.
/// </summary>
public readonly record struct Locale
{
    public string Code { get; }
    public string Name { get; }
    public CultureInfo Culture { get; }

    private Locale(string code, string name)
    {
        Code = code;
        Name = name;
        Culture = CultureInfo.GetCultureInfo(code);
    }

    // Supported locales
    public static readonly Locale French = new("fr-FR", "Fran�ais");
    public static readonly Locale English = new("en-US", "English");

    // Default fallback
    public static readonly Locale Default = French;

    public static Locale FromCode(string code)
    {
        return code.ToLowerInvariant() switch
        {
            "fr" or "fr-fr" or "fr-ca" or "fr-be" => French,
            "en" or "en-us" or "en-gb" or "en-au" => English,
            _ => Default
        };
    }

    public override string ToString() => Code;
}
