---
name: design-system-audit
description: Design-system maturity audit — token architecture (3-tier global/alias/component), component API consistency, theming, governance, documentation, coverage. Use when reviewing a UI library, adding a new component, or assessing whether to build vs. extend.
---

# Skill: Design System Audit

**Focus:** measure a UI library's maturity, find drift, decide what to centralize vs. specialize. Pairs with `ui-ux-audit` (usability) and `accessibility-audit` (compliance).

Distilled from USWDS maturity model, Material 3 / Carbon / Polaris guidelines, the W3C Design Tokens Specification (DTCG), and the patterns mature systems converge on after multiple themes / apps.

---

## The 10 hard rules (refuse on sight)

1. **Component prop named after a value, not a role.** `color="red"` is wrong; `variant="danger"` is right. Forces a re-write when the brand color changes.
2. **Component that imports app-level routing or state.** Library components must be pure presentation + accept callbacks/refs/children. No `useNavigate`, no Redux selectors, no `import { someApp } from '../app'`.
3. **Hex / RGB literal in a component CSS module.** Every color comes from a token (`var(--color-…)`).
4. **`!important` in a library stylesheet.** A library cell saying "I win" against consumers is a smell.
5. **Inline styles that override the theme.** Inline `style={{ color: '#fff' }}` defeats theming.
6. **Boolean-prop explosion** (`primary`, `secondary`, `tertiary`, `ghost`, `danger`, `success` all as `boolean`). Collapse into one `variant` union.
7. **Component without `className` and forwardable ref.** Consumers can't compose otherwise.
8. **API where two props can disagree.** `<Button disabled={true} onClick={fn}>` — pick one source of truth.
9. **Z-index hardcoded** in components. Z-index belongs to a token scale (`--z-modal`, `--z-toast`, …).
10. **Same component in two places** (app vs. library) with diverging APIs. Pick one home and migrate.

---

## 1. Token architecture (3-tier)

Mature systems use a 3-tier token model:

```
Global / primitive    →  Alias / semantic     →  Component
(raw values)            (role-bound)            (override per cmpt)
--blue-500              --color-primary         --button-bg-primary
#3B82F6                 var(--blue-500)         var(--color-primary)
```

Rules:

- **Components reference alias tokens only** (`--color-primary`, never `--blue-500`).
- **Themes swap aliases, not globals.** Dark mode redefines `--color-primary` to a different global.
- **Component-tier tokens are opt-in** — only introduce when a consumer needs to retheme one component without re-skinning the system.
- **Naming**: `--{category}-{role}[-{state}]`. Examples: `--color-text-primary`, `--spacing-3`, `--radius-md`, `--font-size-lg`.
- **No hue in alias names.** `--color-error`, not `--color-red`. The day the brand turns errors orange, only the global changes.

### Token categories every system needs

| Category | Examples | Notes |
|---|---|---|
| Color | `--color-bg`, `--color-surface`, `--color-border`, `--color-text-primary`, `--color-primary`, `--color-error`, `--color-success`, `--color-warning`, `--color-info` | + `*-hover`, `*-light`, `*-text` variants |
| Typography | `--font-family-sans`, `--font-size-{xs..3xl}`, `--font-weight-{regular,medium,semibold,bold}`, `--line-height-{tight,normal,relaxed}` | Avoid `--font-size-h1` — bind in component CSS |
| Space | `--spacing-{0,1,2,3,4,5,6,8,10,12,16}` | 4 px or 8 px scale; powers of 2 |
| Radius | `--radius-{xs,sm,md,lg,full}` | full = 9999 px |
| Shadow / elevation | `--shadow-{xs,sm,md,lg,focus}` | Focus shadow is part of this set |
| Z-index | `--z-{base,dropdown,sticky,modal,toast,tooltip}` | Single source of truth |
| Motion | `--transition-{fast,base,slow}`, `--easing-{out,in-out}` | Honor `prefers-reduced-motion` |

---

## 2. Component API conventions

A library's API should feel like one author wrote it. Hard rules:

- **Variants over booleans** — one `variant: 'primary' | 'secondary' | 'ghost' | 'danger'` prop. Not five booleans.
- **Sizes via union** — `size: 'sm' | 'md' | 'lg'`. Default `'md'`.
- **State is controlled, optional uncontrolled** — every form-ish component accepts `value` + `onChange` AND `defaultValue` for uncontrolled mode.
- **Slots over many props** — heavy components (Card, Modal, Navbar) take `header`, `footer`, `actions`, `children` slots, not 12 string props.
- **Refs forwarded** — every leaf component uses `React.forwardRef` (or React 19 ref-as-prop).
- **`className` always accepted** — merged via `clsx`; library classes win for layout, consumer classes win for color/spacing where intended.
- **`asChild` pattern** (Radix-style) when consumers need to swap the rendered element (e.g. Button as a `<Link>`).

### Naming

| Pattern | Example |
|---|---|
| Component | PascalCase — `KeyBadge`, `SearchBar` |
| Props | camelCase — `onChange`, `isOpen`, `ariaLabel` |
| Variant union | lowercase strings — `'primary' \| 'secondary'` |
| Event handlers | `on{Verb}` — `onSubmit`, `onClose`, `onSelect` |
| Boolean state | `is{State}` — `isOpen`, `isLoading`. Avoid bare `loading` ambiguity |

---

## 3. Atomic structure

| Layer | Examples | Rule |
|---|---|---|
| **Atoms** | Button, Input, Icon, Tag, Badge, Avatar | One semantic unit. No layout assumptions beyond inline / block. |
| **Molecules** | SearchBar, DatePicker, FormField, Breadcrumbs | Composition of atoms with shared state. |
| **Organisms** | Navbar, Modal, DataTable, Card | Multi-region surfaces with their own state. |
| **Templates** | AppShell, PageLayout, EmptyState, ErrorBoundary | Page-level shells. Accept slots, no data dependency. |

A component lives at the **lowest layer where it makes sense**. Don't promote a Tag from atom to molecule just because it gets an icon.

---

## 4. Theming

- **One ThemeProvider** at the app root. Theme = scoped CSS vars on a root element + `data-theme` attribute.
- **Theme switch in < 16 ms.** Use CSS variables — never re-import stylesheets at runtime.
- **Persisted choice** with `system` option (follows `prefers-color-scheme`).
- **Component visual must be theme-driven, not condition-on-mode.** A `useTheme() === 'dark' ? '#000' : '#fff'` in JSX is a smell.
- **Test every component in both themes.** Storybook stories or a `<ThemePreview>` route.

---

## 5. i18n contract

If the system uses an i18n library (e.g. `@familyos/i18n`):

- **Library components own their default strings** through a registration (`uiLibraryTranslations`) AND accept overrides via props (`closeLabel`, `submitLabel`, …).
- **Internal `useI18nIfAvailable`** so library components don't crash when consumed without a provider — fall back to a documented English default.
- **Translation keys exported** so consumers can re-translate (e.g. branding).

---

## 6. Documentation contract

Each component documents:

1. **Purpose** — when to use, when NOT to use, alternatives.
2. **Props table** — auto-generated from TS types.
3. **A11y notes** — keyboard, ARIA, roles applied.
4. **Variants gallery** — every variant × size × state, in both themes.
5. **Composition example** — code snippet matching real usage.

Bare exports without docs are debt.

---

## 7. Governance signals

Healthy systems show these signals — their absence is a finding:

- A `CHANGELOG` per component or per release.
- A `DEPRECATED.md` or `@deprecated` JSDoc with a migration path.
- A "request a component" template (issue or doc).
- An RFC process for breaking changes.
- A "tokens-only" PR rule for design changes (no per-app overrides).

---

## 8. Coverage audit — what to count

Walk every page in the apps. For each visible UI surface, mark whether it uses:

- ✅ a library component (good),
- 🟡 a library component with a one-off CSS override (acceptable, log it),
- 🔴 a bespoke inline component duplicating a library one (debt).

A 70 / 20 / 10 ratio is mature; below 50 / 30 / 20 is drift.

---

## 9. Component "should this exist in the library?" filter

Before adding a component to the library, run the four tests:

1. **Reuse**: is it likely used in ≥ 2 apps or ≥ 3 pages?
2. **Composability**: can it be expressed as a composition of existing atoms?
3. **Visual neutrality**: does it carry a brand or a flow concern? (Brand-specific → app, not library.)
4. **Stable contract**: are the inputs/outputs stable, or will it churn weekly?

If any fails, keep it in the app.

---

## 10. Auditing flow

1. **Inventory exports** — list every component grouped by atomic layer.
2. **Token coverage** — grep for hex / rgb literals in CSS modules outside `tokens.css`. Each is a finding.
3. **API consistency** — check naming, variant unions, size unions, ref forwarding, `className` support.
4. **Cross-app drift** — find duplicated components across app workspaces.
5. **A11y per component** — keyboard, focus, ARIA, color contrast at every variant.
6. **Theme parity** — render every component in light + dark. Note broken contrast.
7. **i18n parity** — verify every default string can be overridden.
8. **Docs parity** — every public export has a usage snippet and a11y notes.

Report findings with severity (P0 / P1 / P2) and file:line evidence. Bias actions toward extending an existing component rather than adding a new one.

---

## 11. References

- W3C Design Tokens Community Group — DTCG specification.
- USWDS Maturity Model.
- Material 3, IBM Carbon, Shopify Polaris — public design system docs.
- Brad Frost — Atomic Design.
- Radix UI — Composition + `asChild` pattern.
