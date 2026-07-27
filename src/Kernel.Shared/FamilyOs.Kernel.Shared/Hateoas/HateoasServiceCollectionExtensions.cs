using Microsoft.Extensions.DependencyInjection;

namespace FamilyOs.Kernel.Shared.Hateoas;

public static class HateoasServiceCollectionExtensions
{
    public static IServiceCollection AddHateoas(this IServiceCollection services)
    {
        services.AddScoped<IHateoasService, HateoasService>();
        services.AddScoped<HateoasEndpointFilter>();
        return services;
    }

    public static IServiceCollection AddHateoasLinkPolicy<TResponse, TPolicy>(this IServiceCollection services)
        where TPolicy : class, IHateoasLinkPolicy<TResponse>
    {
        services.AddScoped<IHateoasLinkPolicy<TResponse>, TPolicy>();
        services.AddScoped<IHateoasLinkPolicyHandle, HateoasLinkPolicyHandle<TResponse>>();
        return services;
    }
}
