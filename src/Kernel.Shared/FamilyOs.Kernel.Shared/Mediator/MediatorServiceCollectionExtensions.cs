using System.Reflection;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace FamilyOs.Kernel.Shared.Mediator;

/// <summary>
/// DI extensions for Mediator registration.
/// </summary>
public static class MediatorServiceCollectionExtensions
{
    /// <summary>
    /// Adds the Mediator plus the built-in pipeline behaviors (logging + slow-execution).
    /// Registration order = pipeline order, outermost first: LoggingBehavior wraps
    /// SlowExecutionBehavior wraps the handler.
    /// </summary>
    public static IServiceCollection AddMediator(this IServiceCollection services, IConfiguration? configuration = null)
    {
        services.AddScoped<IMediator, Mediator>();

        if (configuration is not null)
            services.Configure<PipelineBehaviorOptions>(configuration.GetSection(PipelineBehaviorOptions.SectionName));
        else
            services.AddOptions<PipelineBehaviorOptions>();

        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(SlowExecutionBehavior<,>));

        return services;
    }

    /// <summary>
    /// Registers all IQuery and IUseCase handlers from the specified assemblies.
    /// </summary>
    public static IServiceCollection AddHandlersFromAssembly(
        this IServiceCollection services,
        params Assembly[] assemblies)
    {
        foreach (var assembly in assemblies)
        {
            RegisterHandlers(services, assembly);
        }
        return services;
    }

    private static void RegisterHandlers(IServiceCollection services, Assembly assembly)
    {
        var types = assembly.GetTypes()
            .Where(t => t is { IsClass: true, IsAbstract: false })
            .ToList();

        foreach (var type in types)
        {
            var interfaces = type.GetInterfaces();

            foreach (var @interface in interfaces)
            {
                if (!@interface.IsGenericType)
                    continue;

                var genericDef = @interface.GetGenericTypeDefinition();

                // Register IQuery<,>, IUseCase<,>, IUseCase<> and IDomainEventHandler<>
                if (genericDef == typeof(IQuery<,>)
                    || genericDef == typeof(IUseCase<,>)
                    || genericDef == typeof(IUseCase<>)
                    || genericDef == typeof(IDomainEventHandler<>))
                {
                    services.AddScoped(@interface, type);
                }
            }
        }
    }
}
