# What to add hypermedia to — and what not to

## Add it

When the response is the input to a UI that needs to render conditional affordances:

- **Resource-detail pages** (`GET /statements/{id}`, `GET /engagements/{id}`).
- **Editor screens** where the action set depends on state (draft vs published, archived vs active).
- **Workflow resources** (an account: archive/restore/delete depending on state).

## Don't add it to

- **High-volume read paths** consumed by other services (bulk feeds, search). Add bytes only where a client makes a decision based on them.
- **Webhook payloads / event envelopes** — the consumer doesn't act on this resource; it reacts.
- **Anonymous, fully public read paths** where there are no per-user actions. The envelope would always be `{}`.

## The triage question

*"If a teammate built a generic 'action menu' component reading `_actions`, would it have anything to show on this page?"*

If **no**, skip.
