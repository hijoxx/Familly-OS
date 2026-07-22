using System.Collections.Immutable;

namespace FamilyOs.Kernel.Shared.Hateoas;

public sealed record HateoasLinks(
    HateoasLink? Self,
    IReadOnlyDictionary<string, HateoasLink> Actions)
{
    public static HateoasLinks Empty { get; } =
        new(Self: null, Actions: ImmutableDictionary<string, HateoasLink>.Empty);
}
