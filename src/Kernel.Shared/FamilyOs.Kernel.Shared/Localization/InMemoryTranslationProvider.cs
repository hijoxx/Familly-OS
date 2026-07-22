using System.Text.RegularExpressions;
using FamilyOs.Kernel.Shared.Localization.Builder;

namespace FamilyOs.Kernel.Shared.Localization;

/// <summary>
/// In-memory translation provider using fluent-defined translations.
/// </summary>
public sealed partial class InMemoryTranslationProvider(
    IReadOnlyDictionary<TranslationKey, IReadOnlyDictionary<Locale, string>> translations,
    ILocaleAccessor? localeAccessor = null) : ITranslationProvider
{
    private readonly IReadOnlyDictionary<TranslationKey, IReadOnlyDictionary<Locale, string>> _translations = translations;
    private readonly ILocaleAccessor _localeAccessor = localeAccessor ?? new DefaultLocaleAccessor();

    public Locale CurrentLocale
    {
        get => _localeAccessor.CurrentLocale;
        set
        {
            if (_localeAccessor is DefaultLocaleAccessor)
            {
                DefaultLocaleAccessor.SetLocale(value);
            }
        }
    }

    /// <summary>
    /// Creates a provider from a fluent builder action.
    /// </summary>
    public static InMemoryTranslationProvider Create(Action<ITranslationBuilder> configure)
    {
        var builder = FluentTranslationBuilder.Create();
        configure(builder);
        return new InMemoryTranslationProvider(builder.Build());
    }

    /// <summary>
    /// Creates a provider from multiple registration actions.
    /// </summary>
    public static InMemoryTranslationProvider Create(params Action<ITranslationBuilder>[] registrations)
    {
        var builder = FluentTranslationBuilder.Create();
        foreach (var registration in registrations)
        {
            registration(builder);
        }
        return new InMemoryTranslationProvider(builder.Build());
    }

    public string Translate(TranslationKey key)
    {
        return GetTranslation(key) ?? key.Value;
    }

    public string Translate(TranslationKey key, params object[] args)
    {
        var template = GetTranslation(key);
        if (template is null)
        {
            return key.Value;
        }

        return string.Format(template, args);
    }

    public string Translate(TranslationKey key, IReadOnlyDictionary<string, object> placeholders)
    {
        var template = GetTranslation(key);
        if (template is null)
        {
            return key.Value;
        }

        return ReplacePlaceholders(template, placeholders);
    }

    public bool HasTranslation(TranslationKey key)
    {
        return _translations.ContainsKey(key);
    }

    private string? GetTranslation(TranslationKey key)
    {
        if (!_translations.TryGetValue(key, out var localeTranslations))
        {
            return null;
        }

        // Try current locale first
        if (localeTranslations.TryGetValue(CurrentLocale, out var translation))
        {
            return translation;
        }

        // Fallback to default locale
        if (localeTranslations.TryGetValue(Locale.Default, out var fallback))
        {
            return fallback;
        }

        // Return first available translation
        return localeTranslations.Values.FirstOrDefault();
    }

    private static string ReplacePlaceholders(string template, IReadOnlyDictionary<string, object> placeholders)
    {
        return PlaceholderRegex().Replace(template, match =>
        {
            var key = match.Groups[1].Value;
            return placeholders.TryGetValue(key, out var value)
                ? value?.ToString() ?? string.Empty
                : match.Value;
        });
    }

    [GeneratedRegex(@"\{(\w+)\}")]
    private static partial Regex PlaceholderRegex();
}
