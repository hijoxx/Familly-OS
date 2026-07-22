namespace FamilyOs.Kernel.Shared.Hateoas;

internal interface IHateoasLinkPolicyHandle
{
    Type ResponseType { get; }
    HateoasLinks Build(object response, IHateoasLinkContext context);
}

internal sealed class HateoasLinkPolicyHandle<TResponse>(IHateoasLinkPolicy<TResponse> policy) : IHateoasLinkPolicyHandle
{
    public Type ResponseType => typeof(TResponse);

    public HateoasLinks Build(object response, IHateoasLinkContext context)
    {
        if (response is not TResponse typedResponse)
            throw new ArgumentException(
                $"Response type mismatch. Expected {typeof(TResponse).Name}, got {response?.GetType().Name ?? "null"}.",
                nameof(response));

        return policy.BuildLinks(typedResponse, context);
    }
}
