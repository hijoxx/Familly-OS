namespace FamilyOs.Kernel.Shared.Providers.Sms;

public interface ISmsSender
{
    Task SendAsync(SmsMessage message, CancellationToken cancellationToken = default);
}
