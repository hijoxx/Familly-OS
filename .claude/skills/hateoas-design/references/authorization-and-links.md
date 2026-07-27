# Authorization — the link is the permission

The whole value of HATEOAS in our context comes from one rule: **the set of returned actions IS the set of operations the current user can perform now.**

## The four rules

1. **Single source of truth.** The use case computes `AvailableActions` using the *exact same predicates* the destination use case uses to authorize. Extract those predicates into a `StatementPolicy` static class shared by both. Duplicating `caller.IsOwner(statement)` in two places is the bug.
2. **Re-check on the action call.** A link is a hint. The `PATCH /statements/{id}` endpoint still calls its own use case which still authorizes. Permissions can change between the GET and the PATCH.
3. **Don't expose enumeration via 403.** When a user is missing rights, the link is *absent*, not 403. They get a 403 only if they bypass the link and call the URI directly. That is fine — it's not a leak because they had to know the URI.
4. **Anonymous responses get the same envelope shape with an empty `_actions`.** Don't omit the field on unauthenticated calls; that branches the response type for no benefit.

## Visibility table

| User state | `_self` | `_actions` on resource they own | `_actions` on resource they don't own |
|---|---|---|---|
| Anonymous | present | n/a | `{}` |
| Authenticated, no rights | present | `{ edit, delete, … }` if owner | `{}` |
| Admin | present | full set | full set (with admin-only entries) |

## The "links don't lie" invariant

This is the one invariant the contract relies on. Test it explicitly (see `references/testing.md` for the contract test). If a link is returned for an action the policy rejects, the contract is broken at P0.
