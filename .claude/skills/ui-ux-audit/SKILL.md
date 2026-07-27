---
name: ui-ux-audit
description: Pragmatic UI/UX heuristic audit for web frontends — Nielsen's 10 (refreshed), modern interaction conventions, information density, microcopy, empty/error/loading states. Use when reviewing a page, a flow, a component, or a whole frontend.
---

# Skill: UI/UX Audit

**Focus:** read a UI like a senior designer + product engineer would, find friction, propose fixes. Pairs with `accessibility-audit` (compliance) and `design-system-audit` (consistency).

Distilled from Nielsen Norman Group's 10 usability heuristics (1994, refreshed 2024), Shneiderman's 8 golden rules, Cooper's "About Face", Krug's "Don't Make Me Think", and the conventions that mature SaaS products (Linear, Stripe, Vercel, GitHub) converged on after a decade of iteration.

---

## The 12 hard rules (refuse on sight)

The agent must flag these as **must-fix** without exception:

1. **Page with no `<h1>`.** Every route needs exactly one `<h1>`. Section titles use `<h2>` and below in DOM order.
2. **Link that looks like a button or button that looks like a link.** Routing → `<Link>` / `<a>` with link styling. Action → `<button>` with button styling. Never invert.
3. **Click target smaller than 24×24 CSS px** (WCAG 2.2 SC 2.5.8 minimum, 44×44 ideal). Icon-only buttons are the usual offender.
4. **Destructive action without confirmation.** Delete, unlink, revoke, archive — always confirm with the target's name in the dialog ("Delete project _Atlas_?").
5. **Form submit without a visible loading state AND without disabling the button.** Double-submit is a real bug.
6. **Error message that doesn't tell the user what to do next.** "An error occurred" alone is banned. Pair every error with a recovery action or a precise reason.
7. **Spinner over 1 s on a list endpoint with no skeleton.** Either inline a skeleton matching the final shape, or paginate so the first page is < 1 s.
8. **Modal opening another modal.** Nested modals trap focus and confuse users — flatten the flow or use a multi-step wizard inside one modal.
9. **Disabled control with no explanation.** A greyed-out button without a tooltip / inline reason is the #1 user complaint in B2B SaaS.
10. **Search field with no empty state.** When the result list is empty, show the query, suggest a refinement, and offer a clear-search shortcut.
11. **Truncated text without a tooltip or "show more"** affordance. Truncation hides information; let the user retrieve it.
12. **Different label / wording for the same action across pages.** "Edit profile" / "Modify info" / "Update account" → pick one.

---

## 1. Nielsen's 10 heuristics — refreshed checklist

Apply each heuristic as a question. A "no" is a finding.

### 1.1 Visibility of system status
- Does every async action have a loading state within 100 ms?
- Are long operations (> 4 s) reporting progress, not just "Loading…"?
- After a destructive or important action, is the result visible (toast, in-page banner, redirect)?

### 1.2 Match between system and the real world
- Do labels use the user's vocabulary, not internal model names (`person` not `PersonEntity`)?
- Are dates and durations formatted per the user's locale (intl, not raw ISO)?
- Are jargon and acronyms explained on first occurrence (tooltip or microcopy)?

### 1.3 User control and freedom
- Is there a "back" or "cancel" route on every multi-step flow?
- Can destructive operations be undone (undo toast within 5 s)?
- Does Esc close every dismissible surface (modal, drawer, dropdown)?

### 1.4 Consistency and standards
- Same icon means the same thing across the app (no two pencils for different actions).
- Primary action sits in the same position per surface (bottom-right in dialogs, top-right in headers).
- Date/number/currency formatting uses the same locale provider everywhere.

### 1.5 Error prevention
- Block invalid input before submit (e.g. date pickers reject impossible dates).
- Confirm irreversible actions; ideally type the target name for destructive ops on important entities.
- Reserve "are you sure?" for actions you truly can't reverse — overuse trains users to click through.

### 1.6 Recognition rather than recall
- Recently-viewed items, autocomplete, breadcrumbs, persisted filters.
- Show the entity context (avatar, name, ID) in headers — don't make the user re-derive what they're on.

### 1.7 Flexibility and efficiency of use
- Keyboard shortcuts for power actions (`?` opens cheatsheet).
- Multi-select with shift-click on tables/lists.
- Saved views / pinned filters where users repeat queries.

### 1.8 Aesthetic and minimalist design
- Each surface answers one question. Side-quests live in secondary panels, not in the main view.
- Density follows the audience: dashboards can be dense, marketing pages can't.
- No decorative imagery competing with the data.

### 1.9 Help users recognize, diagnose, and recover from errors
- Error messages name what failed AND what to do next.
- Field errors live next to the field, not in a top banner that requires re-scrolling.
- 4xx/5xx have distinct UX: 4xx invites correction, 5xx invites retry + status link.

### 1.10 Help and documentation
- Empty states teach the feature ("No runs yet — drag your combat log here").
- Tooltips on icon-only controls.
- Link to docs from the surface where the question arises, not from a generic Help menu.

---

## 2. The four states every component owes you

For every screen / panel / list / form, verify all four states exist and feel deliberate:

| State | Trigger | Must contain |
|---|---|---|
| **Empty** | No data | Cause + next step + CTA |
| **Loading** | Pending fetch | Skeleton matching the final layout (not a spinner alone) |
| **Error** | Failed fetch | What broke + retry button + support link |
| **Partial / stale** | Cached or paginated | "Updated X ago" + refresh affordance |

A view that only handles the success path is a finding.

---

## 3. Information density rules

- A row in a table conveys at most **7 visual signals** (cell content, color, icon, weight). Beyond that, split into expandable detail.
- Use **whitespace as a separator** before lines/borders. Lines are loud.
- **Headings hierarchy must follow DOM order.** No `<h1>` after an `<h2>`.
- **Numbers right-align**, text left-align, status pills centered. Never mix.
- **Cards** are for heterogeneous content; **tables** are for comparable rows. Don't use cards for tabular data.

---

## 4. Microcopy rules

- **Buttons are verbs.** "Save changes", not "Submit". "Cancel" or "Discard changes", not "No".
- **Labels are nouns**, not questions. "Email", not "What's your email?".
- **Tone matches risk.** Destructive copy is plain ("Delete account"); positive copy can be warmer ("Welcome back!").
- **Never use "click here".** Make the verb match the destination ("Edit your profile").
- **Don't apologize on errors** ("Oops! Sorry!"). State what happened, then how to recover.

---

## 5. Auditing flow — how to run this skill

1. **Inventory pages and primary user flows** (login, main CRUD, settings, error recovery).
2. **For each page**: confirm the four states, the 12 hard rules, Nielsen's 10.
3. **Score findings** on this severity scale:
   - **P0 — blocker**: violates a hard rule, blocks task completion, or trains a wrong mental model.
   - **P1 — friction**: completes the task but slows or frustrates (poor microcopy, missing keyboard shortcut, weak empty state).
   - **P2 — polish**: aesthetic, density, consistency drift.
4. **Group findings by theme** (forms, navigation, errors, etc.) — flat per-page lists are unactionable.
5. **For every P0 / P1, propose a fix that fits the existing component vocabulary.** Don't invent new components when an existing one can be extended.
6. **Report** with: severity, file:line evidence, recommendation. Quote actual labels.

---

## 6. What to refuse to recommend

- Adding a "carousel" for primary navigation or content. Carousels hide most of the content most of the time.
- "Hamburger menu" on desktop — collapses primary navigation that has the room to stay visible.
- Skeumorphism, drop-shadows-on-everything, glassmorphism unless intentional brand.
- Wizards for tasks under 3 steps. A single form with sections is better.
- Onboarding tours over key actions. They block work. Prefer empty states that teach the feature.

---

## 7. References

- Nielsen Norman Group — 10 Usability Heuristics for User Interface Design (1994, refreshed by Moran & Liu).
- Shneiderman — Eight Golden Rules of Interface Design.
- Krug — "Don't Make Me Think", 3rd ed.
- Linear, Stripe, Vercel design teams — public design posts on consistency, microcopy, empty states.
