namespace FamilyOs.Kernel.Shared.Localization;

/// <summary>
/// Strongly-typed translation key to avoid magic strings.
/// </summary>
public readonly record struct TranslationKey
{
    public string Value { get; }

    public TranslationKey(string value)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(value);
        Value = value;
    }

    public static implicit operator string(TranslationKey key) => key.Value;
    public static implicit operator TranslationKey(string value) => new(value);

    public override string ToString() => Value;
}
