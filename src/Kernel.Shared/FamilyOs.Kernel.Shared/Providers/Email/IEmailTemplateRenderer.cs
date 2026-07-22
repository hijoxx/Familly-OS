namespace FamilyOs.Kernel.Shared.Providers.Email;

/// <summary>
/// Renders a translated email body into a presentation format (HTML).
/// Kept separate from <see cref="FamilyOs.Kernel.Shared.Localization.ITranslationProvider"/> so the
/// rendering engine and the translation engine can evolve independently.
/// </summary>
public interface IEmailTemplateRenderer
{
    /// <summary>
    /// Renders a plain text body (already translated) into an HTML representation
    /// wrapped in a presentation layout.
    /// </summary>
    string RenderHtml(string subject, string plainTextBody);
}
