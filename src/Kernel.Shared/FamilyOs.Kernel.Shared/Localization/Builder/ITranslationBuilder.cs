namespace FamilyOs.Kernel.Shared.Localization.Builder;

/// <summary>
/// Fluent builder for defining translations.
/// </summary>
public interface ITranslationBuilder
{
    /// <summary>
    /// Starts defining translations for a key.
    /// </summary>
    ITranslationKeyBuilder ForKey(TranslationKey key);

    /// <summary>
    /// Builds the translation dictionary.
    /// </summary>
    IReadOnlyDictionary<TranslationKey, IReadOnlyDictionary<Locale, string>> Build();
}

/// <summary>
/// Fluent builder for a specific translation key.
/// </summary>
public interface ITranslationKeyBuilder
{
    /// <summary>French translation.</summary>
    ITranslationKeyBuilder Fr(string text);

    /// <summary>English translation.</summary>
    ITranslationKeyBuilder En(string text);

    /// <summary>Starts a new key definition.</summary>
    ITranslationKeyBuilder ForKey(TranslationKey key);
}
