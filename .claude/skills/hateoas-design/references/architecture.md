# Architecture — where the pieces live

The pattern respects the existing layering (`Domain → Application → Infrastructure → API`). **Link generation lives in the API layer.**

```text
Use Case (Application)
  ├── returns Result<TResource>
  └── returns the AvailableActions enum/flag set in the response DTO

API Endpoint (Adapter)
  ├── awaits use case
  ├── on success → builds the hypermedia envelope via IHateoasService
  └── IHateoasService maps (resource, AvailableActions) → { _self, _actions }
       using LinkGenerator + the BC's LinkPolicy<T>
```

## Why the use case knows the "available actions"

The use case already loads the aggregate and the caller's identity to make the authorization decision. It is the cheapest place to compute "what other actions would have succeeded right now?" — the data is already in memory and the predicates are already written. Re-evaluating them in the API layer means re-loading the aggregate or duplicating the rules.

The use case returns a small **flag enum**, not URIs. URIs are an API concern.

```csharp
[Flags]
public enum StatementActions
{
    None      = 0,
    Edit      = 1 << 0,
    Delete    = 1 << 1,
    Recompute = 1 << 2,
    Export    = 1 << 3,
}

public sealed record GetStatementResult(StatementSnapshot Statement, StatementActions AvailableActions);
```

## Per-BC link policy

The API project (`FamilyOs.Api`) owns a `Hateoas/` folder with one policy per resource (implementing `IHateoasLinkPolicy<T>`), plus `*RouteNames` and `*Rels` constants classes so route names and `rel` keys are never string literals at the call site.

```csharp
public sealed class StatementLinkPolicy : IHateoasLinkPolicy<GetStatementResult>
{
    public HateoasLinks BuildLinks(GetStatementResult response, IHateoasLinkContext ctx)
    {
        var statement = response.Statement;
        var actions = new Dictionary<string, HateoasLink>();

        if (response.AvailableActions.HasFlag(StatementActions.Edit))
            actions[HateoasRels.Edit] = ctx.Link(StatementRouteNames.Update, new { id = statement.Id }, HateoasMethods.Patch);

        if (response.AvailableActions.HasFlag(StatementActions.Delete))
            actions[HateoasRels.Delete] = ctx.Link(StatementRouteNames.Delete, new { id = statement.Id }, HateoasMethods.Delete);

        if (response.AvailableActions.HasFlag(StatementActions.Recompute))
            actions[HateoasRels.Recompute] = ctx.Link(StatementRouteNames.Recompute, new { id = statement.Id }, HateoasMethods.Post);

        var self = ctx.Link(StatementRouteNames.Get, new { id = statement.Id }, HateoasMethods.Get);
        return new HateoasLinks(Self: self, Actions: actions);
    }
}
```

## Minimal-API integration

Named routes — non-negotiable. Without `WithName(...)`, `LinkGenerator` can't resolve them. The endpoint group calls `.WithHateoas()`, which registers a `HateoasEndpointFilter` that runs **after** the handler and wraps the body automatically.

```csharp
public override void Map(RouteGroupBuilder group)
{
    group.MapGet(Get,       "{id}").WithName(StatementRouteNames.Get);
    group.MapPatch(Edit,    "{id}").WithName(StatementRouteNames.Update);
    group.MapDelete(Delete, "{id}").WithName(StatementRouteNames.Delete);
    group.MapPost(Recompute,  "{id}/recompute").WithName(StatementRouteNames.Recompute);
}

private static async Task<IResult> Get(IMediator mediator, Guid id, CancellationToken ct)
{
    var result = await mediator.SendAsync<GetStatementRequest, GetStatementResult>(new(id), ct);
    return result.Match<IResult>(onSuccess: TypedResults.Ok, onFailure: MapError);
}
```

Under the hood, `IHateoasService.Wrap(endpointResult, httpContext)` resolves the right `IHateoasLinkPolicy<T>` (DI-registered) by the response's runtime type, runs it, and returns an `IResult?` that re-serializes the body with `_self` / `_actions` injected at the root. When no policy is registered for the response type, the filter returns `null` and the original `IResult` passes through unchanged.
