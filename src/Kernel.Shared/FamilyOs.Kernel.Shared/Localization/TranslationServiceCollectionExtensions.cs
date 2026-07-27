using Microsoft.Extensions.DependencyInjection;
using FamilyOs.Kernel.Shared.Localization.Builder;

namespace FamilyOs.Kernel.Shared.Localization;

public static class TranslationServiceCollectionExtensions
{
    public static IServiceCollection AddTranslationRegistration(
        this IServiceCollection services,
        Action<ITranslationBuilder> registration)
    {
        services.AddSingleton(registration);
        return services;
    }

    public static IServiceCollection AddTranslationProvider(this IServiceCollection services)
    {
        services.AddSingleton<ILocaleAccessor, DefaultLocaleAccessor>();
        services.AddSingleton<ITranslationProvider>(sp =>
        {
            var registrations = sp.GetServices<Action<ITranslationBuilder>>().ToArray();
            var localeAccessor = sp.GetRequiredService<ILocaleAccessor>();
            var builder = FluentTranslationBuilder.Create();
            foreach (var registration in registrations)
            {
                registration(builder);
            }
            return new InMemoryTranslationProvider(builder.Build(), localeAccessor);
        });
        return services;
    }
}
