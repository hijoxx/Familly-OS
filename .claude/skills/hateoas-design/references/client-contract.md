# Client contract (TypeScript)

The frontend treats the envelope as the canonical answer for "what can I do here." A thin TS layer normalizes it:

```ts
type Action = { href: string; method: 'GET'|'POST'|'PATCH'|'PUT'|'DELETE'; accepts?: string };

type Envelope<T> = T & {
  _self?: Action;
  _actions: Record<string, Action>;        // always present, possibly {}
  _pagination?: { next: Action | null; prev: Action | null; total: number };
};

function can(resource: Envelope<unknown>, action: string): boolean {
  return action in resource._actions;
}
```

## Usage

UI code becomes:

```tsx
{can(statement, 'delete') && (
  <DeleteButton
    onClick={() => fetch(statement._actions.delete.href, { method: statement._actions.delete.method })}
  />
)}
```

No more hand-maintained `canEditStatement(user, statement)` on the frontend.

## Hard rule

The frontend **never** reconstructs URIs. It either has the action object or it hides the control.

## Rel constants on the client

Mirror the server's `LinkRels` as a TypeScript constant module:

```ts
export const Rels = {
  Edit: 'edit',
  Delete: 'delete',
  Archive: 'archive',
  Restore: 'restore',
  // ...
} as const;
```

Use `Rels.Edit` everywhere, never the bare string. Rename safety + IDE autocomplete.
