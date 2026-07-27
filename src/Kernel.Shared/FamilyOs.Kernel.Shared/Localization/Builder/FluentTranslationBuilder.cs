namespace FamilyOs.Kernel.Shared.Localization.Builder;

/// <summary>
/// Fluent implementation for building translations.
/// </summary>
public sealed class FluentTranslationBuilder : ITranslationBuilder, ITranslationKeyBuilder
{
    private readonly Dictionary<TranslationKey, Dictionary<Locale, string>> _translations = [];
    private TranslationKey _currentKey;

    public ITranslationKeyBuilder ForKey(TranslationKey key)
    {
        _currentKey = key;
        if (!_translations.ContainsKey(key))
        {
            _translations[key] = [];
        }
        return this;
    }

    public ITranslationKeyBuilder Fr(string text)
    {
        EnsureKeySet();
        _translations[_currentKey][Locale.French] = text;
        return this;
    }

    public ITranslationKeyBuilder En(string text)
    {
        EnsureKeySet();
        _translations[_currentKey][Locale.English] = text;
        return this;
    }

    private void EnsureKeySet()
    {
        if (_currentKey.Value is null)
        {
            throw new InvalidOperationException("Call ForKey() before adding translations.");
        }
    }

    public IReadOnlyDictionary<TranslationKey, IReadOnlyDictionary<Locale, string>> Build()
    {
        return _translations.ToDictionary(
            kvp => kvp.Key,
            kvp => (IReadOnlyDictionary<Locale, string>)kvp.Value);
    }

    /// <summary>
    /// Creates a new builder instance.
    /// </summary>
    public static FluentTranslationBuilder Create() => new();
}
