namespace FamilyOs.Kernel.Shared.Providers.Email;

public interface IEmailSender
{
    Task SendAsync(EmailSettings settings, Email email);
}
