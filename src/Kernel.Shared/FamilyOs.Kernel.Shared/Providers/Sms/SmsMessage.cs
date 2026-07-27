namespace FamilyOs.Kernel.Shared.Providers.Sms;

public sealed record SmsMessage(
    string To,
    string From,
    string Body);
