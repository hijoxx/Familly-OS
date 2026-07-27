namespace FamilyOs.Kernel.Shared.DependencyInjection;

/// <summary>
/// Marker interface for services that should be registered with a scoped lifetime
/// by <see cref="ServiceMarkerCollectionExtensions.AddMarkedServicesFromAssembly"/>.
/// </summary>
public interface IScopedService;
