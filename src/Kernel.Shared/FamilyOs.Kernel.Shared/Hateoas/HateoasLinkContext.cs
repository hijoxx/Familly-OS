using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace FamilyOs.Kernel.Shared.Hateoas;

internal sealed class HateoasLinkContext(HttpContext httpContext, LinkGenerator linkGenerator) : IHateoasLinkContext
{
    public ClaimsPrincipal User => httpContext.User;

    public bool IsAuthenticated { get; } = httpContext.User.Identity?.IsAuthenticated ?? false;

    public HateoasLink Link(string routeName, object? routeValues, string method, string? accepts = null)
    {
        var href = linkGenerator.GetPathByName(httpContext, routeName, routeValues)
            ?? throw new InvalidOperationException(
                $"Route '{routeName}' could not be resolved. " +
                $"Ensure the endpoint is mapped with .WithName(\"{routeName}\").");

        return new HateoasLink(href, method, accepts);
    }
}
