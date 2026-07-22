namespace FamilyOs.Kernel.Shared.Localization;

/// <summary>
/// Provides access to the current request's locale.
/// </summary>
public interface ILocaleAccessor
{
    Locale CurrentLocale { get; }
}

/// <summary>
/// Default implementation using a static/ambient context.
/// Can be replaced by scoped implementation for web requests.
/// </summary>
public sealed class DefaultLocaleAccessor : ILocaleAccessor
{
    private static readonly AsyncLocal<Locale?> _current = new();

    public Locale CurrentLocale
    {
        get => _current.Value ?? Locale.Default;
        set => _current.Value = value;
    }

    public static void SetLocale(Locale locale) => _current.Value = locale;
    public static void Reset() => _current.Value = null;
}
