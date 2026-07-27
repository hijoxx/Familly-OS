namespace FamilyOs.Kernel.Shared.Hateoas;

public sealed record HateoasLink(string Href, string Method, string? Accepts = null);
