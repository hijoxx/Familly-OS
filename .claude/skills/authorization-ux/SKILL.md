---
name: authorization-ux
description: Authorization & permission UX patterns — visibility vs. operation vs. data layer, "you don't have access" states, conditional affordances, ownership signals, frontend-vs-backend enforcement boundary. Use when designing or reviewing any flow with roles, ownership, or read-only vs. edit modes.
---

# Skill: Authorization UX

**Focus:** make access intent visible and intuitive without leaking what users can't see and without trusting the client. Pairs with `ui-ux-audit` (usability) and `accessibility-audit` (focus states on conditional UI).

The frontend's job is **disclosure + affordance**, not enforcement. The backend is the source of truth; the UI mirrors it so users understand what they can do, what they can't, and what they would need to do to gain access.

---

## The 10 hard rules (refuse on sight)

1. **Authorization checked only on the frontend.** Every protected route, mutation, and field is enforced server-side. The UI mirrors the rule for affordance, never replaces it.
2. **JWT / role list parsed and trusted client-side for sensitive actions.** Display from claims; authorize on the server with each request.
3. **Disabled control with no tooltip explaining why** or no link to fix it. Train users to expect a reason on every dimmed button.
4. **Hidden control with no read-only fallback** when the user still owns the entity. If the user can see the entity, they can usually see *that* an action exists; they just can't perform it.
5. **`401` and `403` rendered identically.** 401 means "log in"; 403 means "your account exists but lacks rights". The recovery paths differ.
6. **Stale UI after a permission revocation.** When the user's role changes mid-session, the app must either refresh or display a "permissions updated" banner with a refresh CTA.
7. **Sensitive entity name leaked in 403.** "You can't edit project _Atlas_" is fine; "You can't edit project _Project Falcon Confidential_" is not.
8. **"Request access" with no follow-through.** If you offer the button, you owe an email / status / approval flow.
9. **Role implied by UI only** (admin sees more buttons; nothing else differs). Add an explicit role indicator in the profile menu (`Acting as: Admin`) when the user has elevated rights.
10. **Empty state that doesn't distinguish "no data" from "no access".** "Nothing here yet" reads as your fault; "You don't have access to view this list" tells the user the real situation.

---

## 1. The three permission layers

Mature systems control three layers; the UI must reflect all three:

| Layer | What it controls | UI response |
|---|---|---|
| **Page** | Whether the route is reachable | Hide nav entry + return 403 page on direct hit |
| **Operation** | Whether the action is callable on the entity | Disable / hide the button with explanation |
| **Data / field** | Whether the field is visible / editable | Read-only render + lock icon, or omit field |

A button you can click but that fails on submit is the worst case — the user doesn't know if it's a bug. Push the check up to the closest layer.

---

## 2. Visibility patterns

For each control, choose one mode:

### A. Hide
Use when revealing the control would leak information OR be confusing.
- "Delete organization" hidden from non-owners — they can't even imagine doing it.
- Admin-only pages absent from the nav.

### B. Disable + explain
Use when the control's existence is non-secret and the user might want to know why they can't act.
- "Approve invoice — Requires Finance Approver role".
- Tooltip on hover/focus; same text repeats in `aria-describedby` for AT.

### C. Read-only render
Use when the data is for the user but they can't edit it.
- Settings page for a member account showing fields as plain text + a "Contact your admin to change" footer.
- A shared agenda or `TimeSlot` a scoped viewer can see but not edit.

### D. CTA to request access
Use when getting access is a defined workflow.
- "You don't have access to this project. [Request access]" with a real submission path.

---

## 3. Ownership signals — "is this mine?"

When the same UI is used for both your-own view and someone-else's-view:

- **Show an explicit "You" badge** next to the entity name when matched. Don't expect the user to recognize their own avatar.
- **Persistent affordance for self**: a "Edit my info" or "Settings" CTA in the header of the self-view.
- **Disable / hide** "follow", "report", "block" actions on the self-view.
- **The URL is identical** for owner and visitor (same `/profile/{id}`); the chrome differs. Don't fork to `/me/profile` vs `/users/{id}` — that doubles routes and breaks share links.

### Inside aggregated views (composition lists, mention lists)

- Highlight the self-entry visually (bordered, primary-tinted card) AND with a text badge ("You" / "Vous"). Color alone is not enough (WCAG 1.4.1).
- Keep the navigation behavior identical (clicking your own row still navigates to your profile).

---

## 4. The unauthorized-page UX

When the user lands on a route they can't access (direct hit, expired session, downgrade), serve a dedicated screen — not a 404, not a blank.

### 401 (not authenticated)
- Headline: "Sign in to continue."
- Sub: explain why this requires sign-in (single sentence).
- CTA: "Sign in" → preserves the return URL so they land on the original page after.
- Secondary: "Sign up" if applicable.

### 403 (authenticated, insufficient rights)
- Headline: "You don't have access to this page."
- Sub: state the missing role / context if non-sensitive ("Admin role required").
- CTA: "Request access" (if workflow exists) OR "Go to dashboard".
- Secondary: "Contact your administrator".
- Never expose internal role names ("ROLE_DBA_INTERNAL"). Use human language.

### Field-level deny
- Inline message under the form: "You can edit your display name. Email changes require an admin."
- Lock icon next to the field, with `aria-label="Locked — admin only"`.

---

## 5. Confirmations and destructive actions

When an action is gated by ownership / role:

- **Confirm with the target name** typed by the user for high-stakes destructive actions ("Type `Atlas` to delete").
- **Show the consequences** ("This will revoke 3 invitations and delete 12 documents").
- **Two-step pattern** for irreversible: "Delete" → confirm dialog → "Yes, delete X".
- Pair with a **5 s undo toast** for any action that can be safely reversed (archive, soft-delete).

---

## 6. Session expiry and permission drift

The session can expire mid-flow; permissions can be revoked mid-session.

- **Detect 401 globally** in the fetch layer — surface a "Your session expired. Sign back in to keep your changes." modal.
- **Preserve form state** in localStorage during the re-auth round-trip so the user doesn't lose work.
- **Permission drift**: if a 403 comes back from an action the UI thought was allowed, refresh the user's permission set, then explain ("Your role changed. You no longer have edit access.") and re-render in read-only.

---

## 7. Token / claims handling

- The JWT (or session cookie) is **never read for authorization decisions in components**. Components read the user's *capability set* from a context provider; the provider materializes it from the token + cached `/me` response.
- `useCan(capability)` / `useHasRole(role)` hook returns boolean — components never inspect raw claims.
- Refresh strategy: silent refresh on expiry; visible re-auth on hard expiry.

---

## 8. Multi-tenant / role-switching UI

If the user can act under multiple tenants or assume roles:

- **Tenant switcher in the chrome**, always visible (header dropdown). Includes the current tenant name and avatar.
- **Acting-as banner** when the active role is elevated ("Acting as Owner of Atlas — exit").
- **Distinct theme accent** in elevated mode (subtle border or top stripe) to remind the user they're acting on someone else's behalf.
- **Audit trail visible to the user**: "Last action in this tenant: 2 min ago".

---

## 9. Patterns for our domain (scoped resources, no public surface)

FamilyOs is private by design — "jamais de donnée publique dans le compte." Nothing is world-readable; visibility resolves at `(resource × link)`. So the patterns map to **scope**, not to a public URL:

- **A resource renders only for people in its scope.** A shared `TimeSlot` or agenda is visible to its owner and to the persons/circles in its scope — everyone else gets a **404, not a locked view** (don't leak the resource's existence).
- **The owner sees edit affordances; a scoped viewer sees read-only.** Same components (Avatar + Badge + a "You" / "Shared with you" signal), no special skin for the self-view.
- **Settings live elsewhere** (`/me/settings`), never mixed into a shared-resource view. Editing a resource ≠ editing account settings.
- **Gate both read and write** — read on scope membership, write on ownership / edit-right within the scope. The server re-checks on every request; the UI only mirrors it.

---

## 10. Auditing flow

For each protected surface:

1. **List the layers it gates** — page / operation / data.
2. **Where is enforcement?** Backend route + frontend mirror. Note any case where the frontend is the only gate.
3. **Visibility mode** — hide / disable+explain / read-only / CTA-to-request. Is the chosen mode appropriate?
4. **401 vs 403 distinction** — are the two flows visually and copy-wise distinct?
5. **Ownership signal** — is "this is yours" obvious without color alone?
6. **Recovery** — for every locked control, can the user discover how to gain access?
7. **Session expiry path** — what happens at 401 mid-flow? Is the work preserved?
8. **Permission drift path** — what happens at 403 from a hot action?
9. **Read-only fallback** — does the form re-render correctly when the user loses edit rights?

Report findings with severity:
- **P0**: missing backend enforcement, leaked sensitive name, lost user work on 401.
- **P1**: disabled-without-reason, identical 401/403 UX, missing ownership signal.
- **P2**: no role indicator in header, no "request access" workflow, color-only ownership signal.

---

## 11. References

- OWASP Top 10 — Broken Access Control (#1 in 2021 and 2025 rankings).
- Auth0 docs — RBAC, fine-grained authorization.
- Stripe Dashboard, Linear, GitHub — public examples of disable + reason patterns.
- Nielsen Norman Group — Error Messages: 12 Tips and Don'ts.
