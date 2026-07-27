---
name: hateoas-design
description: HATEOAS / Richardson Maturity Level 3 — design rules for adding hypermedia controls (available actions per response) to FamilyOs's Minimal-API endpoints. Covers format choice (custom over HAL/Siren), authorization-driven link visibility, per-BC link policies, response envelopes, client contract, pitfalls. Use when adding `_links` / `_actions` to an endpoint, designing a new resource response, or auditing an existing one.
---

# Skill: HATEOAS Design (Richardson Level 3)

**Focus:** make each API response self-describing about *what the current user can do next* on this resource, without leaking actions they can't perform and without re-doing authorization on the client. Pairs with `authorization-ux` (UI mirror) and the FamilyOs CLAUDE.md architecture rules.

The point is **not** "pure REST." The point is **collapsing the request-permission round-trip**: the response that returns a resource already tells the client which mutations are open right now, with the URI and HTTP verb to invoke them. The frontend stops guessing; it just renders what the server hands it.

---

## Reality check — read before adopting

HATEOAS is a constraint Roy Fielding considered a *pre-condition of REST*. Almost no major public API implements it. There are good reasons (bandwidth, no client consumes generic hypermedia, no agreed format, auth-context coupling).

The version we adopt in FamilyOs is **pragmatic Level 3**: a small, opt-in `_actions` block on selected resources, driven by the same authorization the backend already enforces. We do **not** ship a generic Siren engine; we ship a thin `IHateoasService` (with per-resource `IHateoasLinkPolicy<T>` implementations) that the endpoint pipeline calls when relevant.

**If the only justification for adding hypermedia is "REST purity," reject the change.** The justification must be a concrete client benefit: removing a `GET /me/permissions` round-trip, removing a hand-maintained `canEdit` mirror on the frontend, enabling a generic action menu.

---

## The 10 hard rules (refuse on sight)

1. **Hypermedia replaces server authorization.** Links describe *current* permissions; the protected route must still enforce them. Forging a request to a hidden URI must fail with 403.
2. **Hardcoded URLs in the link.** Every `href` is generated from a named route (Minimal-API `WithName(...)` + `LinkGenerator`). String-concatenated paths drift on rename.
3. **A link points to an action the current user cannot perform.** If the policy says "owner only" and the caller isn't owner, the link is **absent**, not disabled. A returned link is a promise.
4. **Two formats in the same API surface.** Pick one envelope per BC and stay with it.
5. **Domain or Application layer assembles links.** Link generation is a primary-adapter concern. The use case returns `(Snapshot, AvailableActions flag)`; the API layer translates to URIs.
6. **Generic `_links` on every endpoint.** Adding hypermedia to high-frequency, anonymous, read-only endpoints (search, leaderboards) burns bandwidth for no client value.
7. **Action URIs without the HTTP method.** Always emit `method`. Optionally `accepts` for body schema hints.
8. **Different shapes for "no actions" and "actions empty."** If the response includes `_actions`, it's always an object (possibly `{}`), never absent.
9. **Link names invented per endpoint.** Pick a vocabulary per BC (`LinkRels.cs`) and reuse.
10. **Localized text inside the link object.** Labels live on the frontend or in a translation service. Links carry `rel`, `href`, `method`, and at most `title` for debugging.

---

## Audit checklist (per resource endpoint)

1. **Does the route have a stable name?** `WithName("<bc>.<resource>.<action>")` — kebab-case BC, dotted hierarchy.
2. **Does the use case return `AvailableActions`?** Or is the endpoint computing them by hand from the snapshot?
3. **Is each action in `_actions` backed by a real registered policy / route?** Smoke-test with the "link doesn't lie" test (see `references/testing.md`).
4. **Are anonymous responses stable-shape?** `_actions: {}` — not `null`, not omitted.
5. **Are collection responses correctly split?** Item actions on items; collection actions on root.
6. **Do rel names follow the BC's vocabulary?** Check the BC's `LinkRels.cs` constants file.
7. **Is there a single place to find "what actions exist on resource X?"** The policy file. If the answer is "grep the endpoints," refactor.
8. **Bandwidth sanity-check.** Response size delta acceptable for the page type.

### Severity

- **P0**: link returned for an action the policy rejects (or vice-versa). Contract broken.
- **P0**: `href` hand-built from a template instead of `LinkGenerator`. Will silently break on route rename.
- **P1**: `_actions` shape varies between callers.
- **P1**: link generation duplicates authorization predicates already in the use case.
- **P2**: missing `_self` on a single-resource response.
- **P2**: no architecture test pinning the convention.

---

## Adoption strategy (do not big-bang)

| Phase | Work |
|---|---|
| 0 — Plumbing | `IHateoasService`, `Envelope`/`Action` DTOs in `SharedKernel`, `AddHateoas()` DI extension. No endpoint changes. |
| 1 — One pilot resource per BC | Pick the resource with the richest action set. Add `WithName`, write the `LinkPolicy`, opt in. Additive field; no flag needed. |
| 2 — Frontend consumes one action | Switch one button from "hardcoded route + client `canDelete`" to `run._actions.delete`. Measure: did we delete the client-side authorization check? |
| 3 — Audit pass | For each remaining resource-detail endpoint, decide add / skip using `references/when-to-add.md`. Document the decision in the endpoint file. |
| 4 — Architecture test | Lock in: any new endpoint matching the "resource detail" predicate must produce an envelope. |

**Don't skip Phase 2.** Until a frontend has actually consumed a link, the hypermedia is theoretical and may bake in the wrong shape.

---

## Deeper references (read on demand)

| Need | File |
|---|---|
| Envelope format (`_self`, `_actions`, `_pagination`), why custom over HAL/Siren/JSON:API | `references/format-and-envelope.md` |
| Architecture — where link generation lives, per-BC policies, Minimal-API integration | `references/architecture.md` |
| Authorization — the link is the permission; visibility table; "links don't lie" rule | `references/authorization-and-links.md` |
| Collections — pagination, item-level actions, collection-level actions | `references/collections.md` |
| When to add hypermedia / when not to | `references/when-to-add.md` |
| Client contract (TypeScript) | `references/client-contract.md` |
| Versioning and evolution of rels | `references/versioning.md` |
| Testing — unit / E2E / architecture tests; the "link doesn't lie" test | `references/testing.md` |
| Pitfalls — observed mistakes | `references/pitfalls.md` |
| Vocabulary — link relations used in FamilyOs | `references/vocabulary.md` |

---

## References

- Roy T. Fielding — *Architectural Styles and the Design of Network-based Software Architectures* (PhD, 2000), §5.1.5 + §6.5.
- Martin Fowler — [Richardson Maturity Model](https://martinfowler.com/articles/richardsonMaturityModel.html).
- Mike Amundsen — *Building Hypermedia APIs with HTML5 and Node*, O'Reilly.
- Kevin Sookocheff — *On choosing a hypermedia type for your API*.
- [Siren spec](https://github.com/kevinswiber/siren); [HAL spec](https://stateless.group/hal_specification.html).
