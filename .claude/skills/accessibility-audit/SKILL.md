---
name: accessibility-audit
description: WCAG 2.2 AA audit checklist for React frontends — keyboard, focus, labels, ARIA patterns, contrast, motion, the 9 new 2.2 criteria. Use when reviewing any new component, form, modal, page, or doing a full a11y pass.
---

# Skill: Accessibility Audit

**Focus:** WCAG 2.2 AA conformance applied to a React/TypeScript SPA. Pairs with `ui-ux-audit` (usability) and `design-system-audit` (token-level contrast).

WCAG 2.2 AA is the realistic target globally now — the European Accessibility Act took effect 28 June 2025, and U.S. ADA litigation continues. Six of the nine new WCAG 2.2 criteria are A or AA.

---

## The 12 hard rules (refuse on sight)

1. **Click target smaller than 24×24 CSS px.** WCAG 2.2 SC 2.5.8 (AA). Icon-only buttons must add padding.
2. **Focus trap that can't be exited with Esc + Tab.** Modal, drawer, popover, command palette — Esc closes, Tab cycles, focus restores to opener.
3. **Color as the sole encoding** for meaning (red = error, green = success). Pair every color signal with text, icon, or shape (SC 1.4.1).
4. **Text contrast below 4.5:1** for normal text or **3:1** for ≥ 18 pt / 14 pt bold (SC 1.4.3). 3:1 also applies to non-text UI components (icons, borders) (SC 1.4.11).
5. **Focus indicator absent or hidden** behind sticky header/footer. SC 2.4.7 + new SC 2.4.11 "Focus Not Obscured (Minimum)" (AA).
6. **Form input without a programmatic label.** Either `<label htmlFor>` or `aria-label` / `aria-labelledby`. `placeholder` is NOT a label.
7. **Error message that's not linked to its input.** Use `aria-describedby` + `aria-invalid="true"`. Errors must also be perceivable to AT (visible text, not color alone).
8. **Page that doesn't change `<title>`** on route change. SPA gotcha — set `document.title` per route or use a Helmet/Head primitive.
9. **Animation > 5 s, flashing > 3×/s, or parallax** without honoring `prefers-reduced-motion`. SC 2.3.3 (AAA) / SC 2.3.1 (A) for flashing.
10. **Heading levels skip** (e.g. `<h1>` then `<h3>` with no `<h2>`). SC 1.3.1.
11. **Interactive `<div>` / `<span>` without role + tabIndex + key handlers.** Use semantic elements (`<button>`, `<a>`, `<input>`). If you must use a div, you owe the full keyboard contract.
12. **Authentication that blocks paste, depends on memory, or has no passkey/magic-link** path. New SC 3.3.8 "Accessible Authentication (Minimum)" (AA).

---

## 1. Keyboard

Every interactive element must be reachable AND operable via keyboard. Test with Tab / Shift+Tab / Enter / Space / Esc / arrows alone:

- **Tab order** follows visual order (top → bottom, left → right in LTR).
- **Skip-to-content link** on every page, becomes visible on focus, first in tab order.
- **`:focus-visible`** ring on every focusable element. Minimum 2 px outline OR 3:1 contrast box-shadow.
- **`tabindex` > 0 is banned**, except temporarily on a programmatically-focused container (e.g. `tabIndex={-1}` on a scroll container that should receive focus on route change).
- **Custom widgets** follow ARIA Authoring Practices Guide (APG) patterns:
  - Tabs → APG Tabs pattern (arrow keys to move, Home/End to first/last)
  - Combobox → APG Combobox pattern (`role="combobox"`, `aria-expanded`, `aria-controls`)
  - Menu → APG Menubar/Menu (arrow keys)
  - Modal → APG Dialog (focus trap, Esc, focus restore)
- **Shortcuts that intercept printable keys** must be disable-able and avoid Tab / Esc / Enter without modifier.

---

## 2. Focus management in SPAs

Single-page apps lose the browser's built-in focus reset on navigation. Compensate:

- On route change, **focus the `<h1>` or main landmark** (`<main tabIndex={-1}>` then `.focus()`). React Router users: wrap in a `useRouteAnnouncement` hook.
- **After modal close**, focus the trigger that opened it.
- **After server action**, focus the result region (toast or inline alert).
- **On submission error**, focus the first invalid field.
- **Never auto-focus an off-screen element**.

---

## 3. ARIA — minimal, structured, deliberate

Five rules of ARIA (W3C):

1. **Don't use ARIA if native HTML works.** A `<button>` beats `role="button"` + `tabIndex` + key handler.
2. **Don't change native semantics** (`<a role="button">` is wrong).
3. **All interactive ARIA must be keyboard accessible.**
4. **Don't add `role="presentation"` / `aria-hidden="true"`** to focusable elements.
5. **All interactive elements must have an accessible name.**

Live regions for async updates:

- `aria-live="polite"` for non-urgent feedback (saved, loaded).
- `aria-live="assertive"` for errors only.
- `role="alert"` is `aria-live="assertive"` + `aria-atomic="true"` — use for true errors, not toasts.
- Use a dedicated **announcer component** for SPA route changes / toasts; don't sprinkle live regions per page.

---

## 4. Forms — the high-fail surface

- **Every input has a visible label** + programmatic association (`htmlFor`).
- **Required fields** marked both visually (asterisk + legend) AND with `aria-required="true"`.
- **Error pattern**:
  ```tsx
  <input
    aria-invalid={hasError}
    aria-describedby={hasError ? `${id}-error` : `${id}-hint`}
  />
  <p id={`${id}-error`} role="alert">…</p>
  ```
- **Group related inputs** with `<fieldset>` + `<legend>`.
- **Autocomplete attributes** on personal-data fields (`autocomplete="email"`, `"name"`, `"current-password"`). Required for WCAG SC 1.3.5.
- **Don't strip paste** on any input (SC 3.3.8). Especially passwords/OTPs.
- **Date inputs**: prefer native `<input type="date">` over custom widgets unless you implement the full date-picker APG pattern.
- **Submit feedback**: button disabled + busy state during request; result announced after.

---

## 5. Color, contrast, and theming

- **Text contrast** (SC 1.4.3 AA):
  - Normal text: ≥ 4.5:1.
  - Large text (≥ 18 pt or 14 pt bold): ≥ 3:1.
- **Non-text contrast** (SC 1.4.11 AA): UI components, icons, focus rings, chart series ≥ 3:1 against adjacent colors.
- **Test BOTH light and dark themes.** Most a11y bugs land when the second theme ships.
- **Don't rely on hue alone** — pair red/green with iconography.
- **Color tokens** should encode role (`--color-error`, `--color-success`), never hue (`--color-red`).
- **Honor `prefers-color-scheme`** at first paint; cache the choice; expose a manual override (system / light / dark).

---

## 6. Motion and animation

- Honor `@media (prefers-reduced-motion: reduce)`:
  - Transitions/animations dropped to 0.01 ms (or replaced with crossfade).
  - Parallax, autoplay video, ambient effects disabled.
- No content flashes more than 3×/sec (SC 2.3.1).
- Auto-advancing carousels need pause/stop control + meet 5 s rule (SC 2.2.2).

---

## 7. Images, icons, charts

- **Decorative images**: `alt=""` + `aria-hidden="true"`. SVG decorations same treatment.
- **Informative images**: meaningful `alt` describing the meaning, not the file. Charts get a text alternative or table fallback.
- **Icon-only buttons**: `aria-label` describing the action, NOT the icon ("Delete", not "Trash icon").
- **Initials avatars** computed from a name: include the full name in `aria-label`, hide the initials with `aria-hidden`.

---

## 8. Navigation, landmarks, semantics

- One `<main>` per page. Wrap with `<header>` / `<nav>` / `<footer>` landmarks.
- Multiple `<nav>` blocks need `aria-label` ("Primary", "Footer").
- `<h1>` per page, unique, descriptive.
- Page title (`document.title`) updates on every route change.
- Breadcrumbs use `<nav aria-label="Breadcrumb">` + `<ol>`.

---

## 9. The nine new WCAG 2.2 criteria

| SC | Level | What to check |
|---|---|---|
| 2.4.11 Focus Not Obscured (Min) | AA | Focused element not entirely hidden by sticky header/footer/cookie banner. |
| 2.4.12 Focus Not Obscured (Enh) | AAA | Not partially hidden either. |
| 2.4.13 Focus Appearance | AAA | Focus ring meets size + contrast minima. |
| 2.5.7 Dragging Movements | AA | Any drag interaction has a single-pointer alternative (click/tap). |
| 2.5.8 Target Size (Minimum) | AA | 24×24 CSS px or spacing equivalent. |
| 3.2.6 Consistent Help | A | Help mechanisms (chat, contact) in the same place across pages. |
| 3.3.7 Redundant Entry | A | Don't ask for the same data twice in one session. |
| 3.3.8 Accessible Auth (Min) | AA | No cognitive function tests (no "type the 3rd letter…"); passkey or magic-link allowed; paste enabled. |
| 3.3.9 Accessible Auth (Enh) | AAA | No cognitive test even with alternative. |

---

## 10. Auditing flow

1. **Automated pass first**: run `axe-core` (via `@axe-core/react` in dev or Playwright/Cypress in CI). Aim 0 violations on every route.
2. **Keyboard pass**: unplug the mouse. Run the top 5 flows end-to-end. Note every dead-end.
3. **Screen reader pass**: VoiceOver (Mac) + NVDA (Windows). Check that headings, landmarks, form errors, and live regions read correctly.
4. **Contrast pass**: open the design tokens; check every text-on-bg pair in both themes. Tools: Stark, Figma plugins, axe.
5. **Reduced-motion pass**: enable in OS settings. Verify no information is lost.
6. **Zoom pass**: 200 % and 400 % browser zoom. No horizontal scroll, no clipped controls (SC 1.4.10).
7. **Report findings** with WCAG SC reference, severity (Blocker / Serious / Moderate), and a code-level fix.

---

## 11. Common false positives

These are NOT findings:

- `aria-label` on a `<button>` that already has visible text → redundant; remove the visible text only if accessibility names duplicate.
- `<a href="#">` for an action with `onClick` → still wrong, but the fix is to use `<button>`, not to add `role="button"`.
- Missing `lang` per node — only `<html lang>` is required; per-node `lang` only for foreign-language excerpts.

---

## 12. References

- W3C — Web Content Accessibility Guidelines (WCAG) 2.2.
- W3C — ARIA Authoring Practices Guide (APG) — current edition.
- WebAIM — WCAG 2 Checklist.
- Deque axe-core rule docs.
- European Accessibility Act 2025 — scope and applicability.
