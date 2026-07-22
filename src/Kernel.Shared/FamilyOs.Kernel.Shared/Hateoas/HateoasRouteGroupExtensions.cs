using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace FamilyOs.Kernel.Shared.Hateoas;

public static class HateoasRouteGroupExtensions
{
    public static RouteGroupBuilder WithHateoas(this RouteGroupBuilder group)
    {
        group.AddEndpointFilter<HateoasEndpointFilter>();
        return group;
    }
}
