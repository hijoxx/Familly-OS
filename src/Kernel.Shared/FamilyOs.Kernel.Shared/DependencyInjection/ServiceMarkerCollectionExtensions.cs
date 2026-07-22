using System.Reflection;
using Microsoft.Extensions.DependencyInjection;

namespace FamilyOs.Kernel.Shared.DependencyInjection;

/// <summary>
/// DI extensions that auto-register services marked with
/// <see cref="IScopedService"/>, <see cref="ISingletonService"/> or
/// <see cref="ITransientService"/> using reflection.
/// </summary>
public static class ServiceMarkerCollectionExtensions
{
    private static readonly IReadOnlyDictionary<Type, ServiceLifetime> LifetimeMarkers =
        new Dictionary<Type, ServiceLifetime>
        {
            [typeof(IScopedService)] = ServiceLifetime.Scoped,
            [typeof(ISingletonService)] = ServiceLifetime.Singleton,
            [typeof(ITransientService)] = ServiceLifetime.Transient,
        };

    public static IServiceCollection AddMarkedServicesFromAssembly(
        this IServiceCollection services,
        params Assembly[] assemblies)
    {
        foreach (var assembly in assemblies)
        {
            RegisterAssembly(services, assembly);
        }
        return services;
    }

    private static void RegisterAssembly(IServiceCollection services, Assembly assembly)
    {
        var candidates = assembly.GetTypes()
            .Where(t => t is { IsClass: true, IsAbstract: false });

        foreach (var type in candidates)
        {
            var lifetime = ResolveLifetime(type);
            if (lifetime is null)
                continue;

            var serviceInterfaces = type.GetInterfaces()
                .Where(i => !LifetimeMarkers.ContainsKey(i))
                .ToArray();

            if (serviceInterfaces.Length == 0)
            {
                services.Add(new ServiceDescriptor(type, type, lifetime.Value));
                continue;
            }

            foreach (var serviceInterface in serviceInterfaces)
            {
                services.Add(new ServiceDescriptor(serviceInterface, type, lifetime.Value));
            }
        }
    }

    private static ServiceLifetime? ResolveLifetime(Type type)
    {
        ServiceLifetime? lifetime = null;
        foreach (var (marker, value) in LifetimeMarkers)
        {
            if (!marker.IsAssignableFrom(type))
                continue;

            if (lifetime is not null)
                throw new InvalidOperationException(
                    $"Type '{type.FullName}' implements multiple service lifetime markers. " +
                    "Pick exactly one of IScopedService / ISingletonService / ITransientService.");

            lifetime = value;
        }
        return lifetime;
    }
}
