using Microsoft.Extensions.DependencyInjection;
using FamilyOs.Kernel.Shared.DependencyInjection;

namespace FamilyOs.Kernel.Shared.UnitTests.DependencyInjection;

public class ServiceMarkerCollectionExtensionsTests
{
    [Fact]
    public void Should_RegisterAsScoped_When_ServiceImplementsIScopedService()
    {
        var services = new ServiceCollection();

        services.AddMarkedServicesFromAssembly(typeof(ScopedFoo).Assembly);

        var descriptor = services.Single(d => d.ServiceType == typeof(IFoo));
        descriptor.ImplementationType.Should().Be(typeof(ScopedFoo));
        descriptor.Lifetime.Should().Be(ServiceLifetime.Scoped);
    }

    [Fact]
    public void Should_RegisterAsSingleton_When_ServiceImplementsISingletonService()
    {
        var services = new ServiceCollection();

        services.AddMarkedServicesFromAssembly(typeof(SingletonBar).Assembly);

        var descriptor = services.Single(d => d.ServiceType == typeof(IBar));
        descriptor.ImplementationType.Should().Be(typeof(SingletonBar));
        descriptor.Lifetime.Should().Be(ServiceLifetime.Singleton);
    }

    [Fact]
    public void Should_RegisterAsTransient_When_ServiceImplementsITransientService()
    {
        var services = new ServiceCollection();

        services.AddMarkedServicesFromAssembly(typeof(TransientBaz).Assembly);

        var descriptor = services.Single(d => d.ServiceType == typeof(IBaz));
        descriptor.ImplementationType.Should().Be(typeof(TransientBaz));
        descriptor.Lifetime.Should().Be(ServiceLifetime.Transient);
    }

    [Fact]
    public void Should_RegisterEveryNonMarkerInterface_When_ServiceImplementsMultipleInterfaces()
    {
        var services = new ServiceCollection();

        services.AddMarkedServicesFromAssembly(typeof(MultiInterfaceService).Assembly);

        services.Should().Contain(d =>
            d.ServiceType == typeof(IFirstAbility) &&
            d.ImplementationType == typeof(MultiInterfaceService));
        services.Should().Contain(d =>
            d.ServiceType == typeof(ISecondAbility) &&
            d.ImplementationType == typeof(MultiInterfaceService));
    }

    [Fact]
    public void Should_NotRegisterMarkerInterfaceItself_When_RegisteringService()
    {
        var services = new ServiceCollection();

        services.AddMarkedServicesFromAssembly(typeof(ScopedFoo).Assembly);

        services.Should().NotContain(d => d.ServiceType == typeof(IScopedService));
        services.Should().NotContain(d => d.ServiceType == typeof(ISingletonService));
        services.Should().NotContain(d => d.ServiceType == typeof(ITransientService));
    }

    [Fact]
    public void Should_RegisterConcreteType_When_ServiceHasNoOtherInterface()
    {
        var services = new ServiceCollection();

        services.AddMarkedServicesFromAssembly(typeof(InterfacelessService).Assembly);

        var descriptor = services.Single(d => d.ServiceType == typeof(InterfacelessService));
        descriptor.Lifetime.Should().Be(ServiceLifetime.Scoped);
    }

    [Fact]
    public void Should_IgnoreAbstractClasses()
    {
        var services = new ServiceCollection();

        services.AddMarkedServicesFromAssembly(typeof(AbstractScopedService).Assembly);

        services.Should().NotContain(d => d.ImplementationType == typeof(AbstractScopedService));
    }

    [Fact]
    public void Should_ResolveServiceFromContainer_When_Registered()
    {
        var services = new ServiceCollection();
        services.AddMarkedServicesFromAssembly(typeof(ScopedFoo).Assembly);

        using var provider = services.BuildServiceProvider();
        using var scope = provider.CreateScope();

        var resolved = scope.ServiceProvider.GetRequiredService<IFoo>();
        resolved.Should().BeOfType<ScopedFoo>();
    }

    public interface IFoo;
    public interface IBar;
    public interface IBaz;
    public interface IFirstAbility;
    public interface ISecondAbility;

    public sealed class ScopedFoo : IFoo, IScopedService;
    public sealed class SingletonBar : IBar, ISingletonService;
    public sealed class TransientBaz : IBaz, ITransientService;
    public sealed class MultiInterfaceService : IFirstAbility, ISecondAbility, IScopedService;
    public sealed class InterfacelessService : IScopedService;
    public abstract class AbstractScopedService : IScopedService;
}
