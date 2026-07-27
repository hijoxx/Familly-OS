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
public enum RunActions
{
    None        = 0,
    Edit        = 1 << 0,
    Delete      = 1 << 1,
    Reparse     = 1 << 2,
    AssignGuild = 1 << 3,
}

public sealed record GetRunResult(RunSnapshot Run, RunActions AvailableActions);
```

## Per-BC link policy

Each API project (`Scheduling.Api`, `Identity.Api`, …) owns a `Hateoas/` folder with one policy per resource (implementing `IHateoasLinkPolicy<T>`), plus `*RouteNames` and `*Rels` constants classes so route names and `rel` keys are never string literals at the call site.

```csharp
public sealed class RunLinkPolicy : IHateoasLinkPolicy<GetRunResult>
{
    public HateoasLinks BuildLinks(GetRunResult response, IHateoasLinkContext ctx)
    {
        var run = response.Run;
        var actions = new Dictionary<string, HateoasLink>();

        if (response.AvailableActions.HasFlag(RunActions.Edit))
            actions[HateoasRels.Edit] = ctx.Link(PveRouteNames.Runs.Update, new { id = run.Id }, HateoasMethods.Patch);

        if (response.AvailableActions.HasFlag(RunActions.Delete))
            actions[HateoasRels.Delete] = ctx.Link(PveRouteNames.Runs.Delete, new { id = run.Id }, HateoasMethods.Delete);

        if (response.AvailableActions.HasFlag(RunActions.Reparse))
            actions[HateoasRels.Reparse] = ctx.Link(PveRouteNames.Runs.Reparse, new { id = run.Id }, HateoasMethods.Post);

        var self = ctx.Link(PveRouteNames.Runs.Get, new { id = run.Id }, HateoasMethods.Get);
        return new HateoasLinks(Self: self, Actions: actions);
    }
}
```

## Minimal-API integration

Named routes — non-negotiable. Without `WithName(...)`, `LinkGenerator` can't resolve them. The endpoint group calls `.WithHateoas()`, which registers a `HateoasEndpointFilter` that runs **after** the handler and wraps the body automatically.

```csharp
public override void Map(RouteGroupBuilder group)
{
    group.MapGet(Get,       "{id}").WithName(PveRouteNames.Runs.Get);
    group.MapPatch(Edit,    "{id}").WithName(PveRouteNames.Runs.Update);
    group.MapDelete(Delete, "{id}").WithName(PveRouteNames.Runs.Delete);
    group.MapPost(Reparse,  "{id}/re-parse").WithName(PveRouteNames.Runs.Reparse);
}

private static async Task<IResult> Get(IMediator mediator, Guid id, CancellationToken ct)
{
    var result = await mediator.SendAsync<GetRunRequest, GetRunResult>(new(id), ct);
    return result.Match<IResult>(onSuccess: TypedResults.Ok, onFailure: MapError);
}
```

Under the hood, `IHateoasService.Wrap(endpointResult, httpContext)` resolves the right `IHateoasLinkPolicy<T>` (DI-registered) by the response's runtime type, runs it, and returns an `IResult?` that re-serializes the body with `_self` / `_actions` injected at the root. When no policy is registered for the response type, the filter returns `null` and the original `IResult` passes through unchanged.
