using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Options;
using JsonOptions = Microsoft.AspNetCore.Http.Json.JsonOptions;

namespace FamilyOs.Kernel.Shared.Hateoas;

internal sealed class HateoasService(
    IEnumerable<IHateoasLinkPolicyHandle> policies,
    LinkGenerator linkGenerator,
    IOptions<JsonOptions> jsonOptions) : IHateoasService
{
    private readonly IReadOnlyDictionary<Type, IHateoasLinkPolicyHandle> _policies = policies.ToDictionary(p => p.ResponseType);
    private readonly JsonSerializerOptions _jsonOptions = jsonOptions.Value.SerializerOptions;

    public IResult? Wrap(object? endpointResult, HttpContext httpContext)
    {
        if (endpointResult is not IValueHttpResult valueResult) return null;

        var value = valueResult.Value;
        if (value is null) return null;

        // Only wrap plain 200 OK responses. Created/Accepted/etc. carry headers
        // (Location, ...) that Results.Json wouldn't preserve — leave them alone.
        var statusCode = (endpointResult as IStatusCodeHttpResult)?.StatusCode ?? StatusCodes.Status200OK;
        if (statusCode != StatusCodes.Status200OK) return null;

        if (!_policies.TryGetValue(value.GetType(), out var handle)) return null;

        var context = new HateoasLinkContext(httpContext, linkGenerator);
        var links = handle.Build(value, context);

        var node = JsonSerializer.SerializeToNode(value, value.GetType(), _jsonOptions);
        if (node is not JsonObject obj) return null;

        if (links.Self is not null)
            obj["_self"] = JsonSerializer.SerializeToNode(links.Self, _jsonOptions);

        obj["_actions"] = JsonSerializer.SerializeToNode(links.Actions, _jsonOptions);

        return Results.Json(obj, _jsonOptions, statusCode: statusCode);
    }
}
