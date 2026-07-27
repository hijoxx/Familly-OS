namespace FamilyOs.Kernel.Shared.Hateoas;

public interface IHateoasLinkPolicy<in TResponse>
{
    HateoasLinks BuildLinks(TResponse response, IHateoasLinkContext context);
}
