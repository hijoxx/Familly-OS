# Testing

Three layers, three styles.

## 1. Unit (Application)

The use case test asserts on `AvailableActions` flags in the returned DTO. **No URLs, no HTTP.**

Example: "delete owner can delete + edit; viewer can only see (None)".

## 2. E2E (API)

The endpoint test does `GET /statements/{id}` as different identities and asserts on `response._actions.keys()`. Then it **follows the link**: `request[response._actions.delete.method](response._actions.delete.href)` and asserts the action succeeds. This is the contract test — if it passes, links don't lie.

## 3. Architecture test (NetArchTest)

- All endpoints that return a public resource carry `WithName`.
- All controllers don't reference `LinkGenerator` directly — they go through `IHateoasService`.
- Add to `tests/FamilyOs.ArchitectureTest/`.

## The "link doesn't lie" test

The single most valuable test in this design:

```csharp
[Fact]
public async Task Returned_action_links_must_be_callable_by_the_same_caller()
{
    var resp = await Client(asOwner).GetAsync("/api/statements/abc123");
    var env = await resp.AsEnvelope<RunResource>();
    foreach (var (rel, action) in env._actions)
    {
        var probe = await Client(asOwner).SendAsync(new HttpRequestMessage(
            new HttpMethod(action.method), action.href));
        probe.StatusCode.Should().NotBe(HttpStatusCode.Forbidden,
            $"rel '{rel}' was returned but server rejects the call");
    }
}
```

Run this for every endpoint that produces an envelope, parameterized by caller identity (owner, viewer, admin, anonymous).
