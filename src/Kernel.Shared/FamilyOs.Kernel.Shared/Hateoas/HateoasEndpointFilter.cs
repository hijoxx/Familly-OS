using Microsoft.AspNetCore.Http;

namespace FamilyOs.Kernel.Shared.Hateoas;

public sealed class HateoasEndpointFilter(IHateoasService service) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var result = await next(context);
        return service.Wrap(result, context.HttpContext) ?? result;
    }
}
