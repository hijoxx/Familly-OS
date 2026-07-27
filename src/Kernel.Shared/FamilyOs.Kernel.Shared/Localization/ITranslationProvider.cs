namespace FamilyOs.Kernel.Shared.Localization;

/// <summary>
/// Port for translation services.
/// </summary>
public interface ITranslationProvider
{
    /// <summary>
    /// Translates a key to the current locale.
    /// </summary>
    string Translate(TranslationKey key);

    /// <summary>
    /// Translates a key with positional arguments.
    /// </summary>
    string Translate(TranslationKey key, params object[] args);

    /// <summary>
    /// Translates a key with named placeholders.
    /// </summary>
    string Translate(TranslationKey key, IReadOnlyDictionary<string, object> placeholders);

    /// <summary>
    /// Checks if a translation exists for the given key.
    /// </summary>
    bool HasTranslation(TranslationKey key);

    /// <summary>
    /// Gets or sets the current locale.
    /// </summary>
    Locale CurrentLocale { get; set; }
}
