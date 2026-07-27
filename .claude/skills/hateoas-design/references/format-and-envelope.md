# Format and envelope

## Format choice

| Format | Verdict for FamilyOs | Why |
|---|---|---|
| **HAL** (`_links` only) | OK for read-mostly resources | Standard, light. No actions/methods natively — extend with custom keys or drop. |
| **Siren** (`links` + `actions`) | Closest to our need | First-class `actions` with `method`, `href`, `fields`. Verbose envelope, low tooling. |
| **JSON:API** | No | Strong opinion on resource shape and relationships; collides with our snapshot/DTO style. |
| **JSON-LD / Hydra** | No | Semantic-web heavy; over-engineered for an internal product API. |
| **Custom envelope** (`_actions` map) | **Yes** | Small, explicit, generated from a single `IHateoasService`. Matches the "I want available actions on every page" intent. |

## The FamilyOs envelope

Resource responses opt in by adding two reserved keys at the root:

```jsonc
{
  // ...resource fields...
  "_self": { "href": "/api/statements/123", "method": "GET" },
  "_actions": {
    "edit":   { "href": "/api/statements/123",          "method": "PATCH", "accepts": "application/json" },
    "delete": { "href": "/api/statements/123",          "method": "DELETE" },
    "recompute": { "href": "/api/statements/123/recompute", "method": "POST" }
  }
}
```

## Envelope rules

- `_self` is always present on a single-resource response. Absent on a collection root.
- `_actions` is **always** an object on single resources (possibly `{}`), so the client's TS type is `Record<string, Action>`, not `Record<string, Action> | undefined`.
- For collections, each item carries its own `_self` / `_actions`. The collection root carries `_actions` only for collection-level operations (e.g. `create`).
- Pagination links live alongside as `_pagination.next` / `_pagination.prev` (separate from `_actions`, which are mutations).
- Keys reserved with leading `_` so they never collide with domain fields.
