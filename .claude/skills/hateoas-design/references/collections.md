# Collection responses

Collections need three things: pagination, item-level actions, collection-level actions (e.g. "create").

```jsonc
{
  "items": [
    { "id": "...", "name": "...", "_self": {...}, "_actions": { "delete": {...} } },
    ...
  ],
  "_pagination": {
    "next": { "href": "/api/statements?cursor=abc", "method": "GET" },
    "prev": null,
    "total": 1284
  },
  "_actions": {
    "create": { "href": "/api/statements", "method": "POST", "accepts": "application/json" }
  }
}
```

## Rules

- **Item-level `_actions`** are computed per item — yes, that means evaluating the policy N times. For large lists, either skip per-item actions entirely (document it) or compute them in one batched pass over the aggregates the use case already loaded.
- **Don't double-emit collection actions** on every page. They go on the *page* envelope, not inside `items[]`.
- **`_pagination.next === null`** (explicit) is preferable to omission. Stable shape.

## Performance note

If a list page returns N items × P actions per item, that's N × P policy evaluations. Make sure:
- The policy is cheap (no per-item DB calls).
- The aggregate data needed by the policy is already loaded by the use case.
- For very large pages, consider a "lean" representation without per-item actions, and have a separate detail endpoint for the action context. Document the trade-off.
