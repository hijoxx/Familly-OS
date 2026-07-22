using Microsoft.AspNetCore.Http;

namespace FamilyOs.Kernel.Shared.Hateoas;

public interface IHateoasService
{
    /// <summary>
    /// Returns a hypermedia-wrapped <see cref="IResult"/> when:
    /// <list type="bullet">
    ///   <item>the endpoint result exposes a value (<c>IValueHttpResult</c>) — i.e. a plain <c>Ok&lt;T&gt;</c>,</item>
    ///   <item>the status code is exactly 200 (Created/Accepted/others are returned unchanged so their <c>Location</c> and other headers are preserved),</item>
    ///   <item>a <see cref="IHateoasLinkPolicy{T}"/> is registered for the runtime type of the value,</item>
    ///   <item>the value serializes to a JSON object.</item>
    /// </list>
    /// Returns <c>null</c> otherwise; callers should fall back to the original result.
    /// </summary>
    IResult? Wrap(object? endpointResult, HttpContext httpContext);
}
