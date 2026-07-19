# Versioning and evolution

- **Adding an action to `_actions`** is **non-breaking**. Clients that don't know the rel ignore it.
- **Removing an action** is **breaking** if clients rely on a specific rel name. Treat rel names as a versioned vocabulary; deprecate before removal.
- **Renaming an action rel** is breaking; alias for one minor version (`edit` and `update` both emitted) and remove in the next.
- **Adding a new reserved root key** (e.g. `_warnings`) requires a vocabulary doc — reserve the `_*` namespace exclusively for the envelope.

## Deprecation pattern

When deprecating a rel:

1. Add the new rel alongside the old in the policy.
2. Communicate to frontend teams.
3. Wait one release cycle (≥ 2 weeks).
4. Remove the old rel.

When a frontend depends on an external integration, the cycle is one quarter, not one release.
