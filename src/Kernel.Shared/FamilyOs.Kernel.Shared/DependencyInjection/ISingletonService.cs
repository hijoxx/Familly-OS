namespace FamilyOs.Kernel.Shared.DependencyInjection;

/// <summary>
/// Marker interface for services that should be registered with a singleton lifetime
/// by <see cref="ServiceMarkerCollectionExtensions.AddMarkedServicesFromAssembly"/>.
/// </summary>
public interface ISingletonService;
