# Vocabulary — FamilyOs link relations

Keep this list short and consistent. Add new rels to the BC's `LinkRels.cs` and document them here.

| `rel`          | When emitted | Method(s) |
|---|---|---|
| `self`         | Always on single-resource responses | GET |
| `edit`         | Caller can mutate the resource (full or partial) | PATCH / PUT |
| `delete`       | Caller can delete the resource | DELETE |
| `archive`      | Soft-delete / state transition to archived | POST |
| `restore`      | Inverse of `archive` | POST |
| `create`       | Collection-level: caller can create a new item | POST |
| `next` / `prev`| Pagination (under `_pagination`, not `_actions`) | GET |
| `parent`       | Navigation up the resource graph | GET |
| `claim`        | Domain-specific: caller can claim ownership | POST |
| `recompute` | Domain-specific: trigger pipeline (a `MonthlyStatement` is recalculable) | POST |

**Avoid synonyms** (`update` vs `edit`, `remove` vs `delete`) — pick one and reject the other in review.

## Adding a new rel

1. Propose in the PR description with the use case.
2. Add to the BC's `LinkRels.cs` constants class.
3. Add to this table.
4. Add to the frontend `Rels` constant module.
5. Use it consistently across all endpoints that emit it.

## Cross-BC consistency

Rels with the same name across BCs **should** mean the same thing. `edit` on a statement and `edit` on an account both mean "the caller can mutate this resource". If the semantics diverge, use a more specific rel.
