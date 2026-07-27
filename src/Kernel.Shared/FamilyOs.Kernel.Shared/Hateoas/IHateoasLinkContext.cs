using System.Security.Claims;

namespace FamilyOs.Kernel.Shared.Hateoas;

public interface IHateoasLinkContext
{
    ClaimsPrincipal User { get; }
    bool IsAuthenticated { get; }

    HateoasLink Link(string routeName, object? routeValues, string method, string? accepts = null);
}
