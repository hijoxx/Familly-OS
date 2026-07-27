# Pitfalls — observed mistakes

- **Computing `_actions` in a separate "permission service" called from the endpoint.** Result: the endpoint does the auth check, the service does it again with subtly different rules, the link lies. **Fix**: compute in the use case; the endpoint formats.
- **One generic `LinkPolicy<object>` resolved by type sniffing.** Looks elegant; impossible to test; impossible to grep for "what actions exist on Statement". **Fix**: one typed policy per resource.
- **Links inside DTOs returned by the Application layer.** Now `Application` references `LinkGenerator` and `HttpContext`. Dependency leak. **Fix**: the use case returns `(Snapshot, Flags)`; the adapter assembles URIs.
- **Templated URIs (`/api/statements/{id}`) in `href`.** A link is a fully-resolved URI for *this* resource. Templates belong in API documentation, not in responses.
- **Reusing the same flag enum across BCs.** Coupling. Each BC's action enum lives in its `Application` project.
- **Forgetting `_self` on a creation response.** `POST /api/statements` returns 201 with `Location:` *and* the envelope's `_self`. Both. The header is for HTTP plumbing; `_self` is for the JSON consumer.
