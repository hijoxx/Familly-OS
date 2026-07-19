---
name: design-system-tokens
description: 3-tier token governance — global (primitive) → alias (semantic) → component (override). Scale, naming, dark/light themes, anti-patterns. Use when introducing a new token, auditing the token layer of a UI library, or building a theming pipeline. Pairs with `design-system-audit` (broader maturity) and `design-system-component-api` (consumption rules).
---

# Skill: Design System Tokens (3-tier governance)

**Focus:** how a UI library names, layers, and consumes design tokens so that themes can be swapped and a brand re-skin touches one file, not 80.

Distilled from the W3C Design Tokens Specification (DTCG), USWDS, Material 3 dynamic color, Carbon, Polaris, Tailwind v4 `@theme`, and shadcn/ui CSS-vars conventions.

---

## The 10 hard rules (refuse on sight)

1. **Hue in alias name.** `--color-red`, `--color-blue-strong` — wrong. Aliases name a *role*, not a value: `--color-error`, `--color-primary-strong`.
2. **Hex / RGB literal in a component file.** Every color must be `var(--…)` or a Tailwind utility backed by a token. No `#3B82F6` in a `.tsx` / `.css` of a component.
3. **Component referencing a global token directly.** `bg-blue-500` or `var(--blue-500)` inside Button is wrong — Button must use `bg-primary` / `var(--color-primary)`.
4. **`!important` in a library token / component CSS.** Allowed only in `@media (prefers-reduced-motion: reduce)` and `@media (forced-colors: active)`.
5. **Inline style overriding a token.** `style={{ color: '#fff' }}` defeats theming. If the value must be dynamic, set a CSS custom property: `style={{ '--row-accent': roleColor } as React.CSSProperties}`.
6. **Z-index as a number literal.** `z-50` / `z-[1]` in a component is a smell. Z-index belongs to a token scale (`--z-dropdown`, `--z-modal`, `--z-toast`, …).
7. **Two parallel sources of truth.** A `tokens.ts` file that lists colors AND a `tokens.css` that lists different colors — pick one. CSS variables are the runtime contract; if a TS file is needed, generate it from CSS or vice versa.
8. **Theme swap touching more than the alias layer.** Dark mode redefines aliases (`--color-bg`, `--color-text-primary`); it never redefines globals. If your dark theme rewrites `--blue-500`, the system is broken.
9. **Magic spacing values.** `padding: 13px` — wrong. Spacing must come from a 4 px or 8 px scale token. Sub-pixel adjustments are a smell.
10. **Component-tier token that has only one consumer.** Don't introduce `--button-bg-primary` "for flexibility" — only when a real consumer needs to re-theme that component without re-skinning the alias.

---

## The 3 tiers

```
Global / primitive    →  Alias / semantic     →  Component (opt-in)
(raw values)            (role-bound)            (override per cmpt)
--blue-500              --color-primary         --button-bg-primary
#3B82F6                 var(--blue-500)         var(--color-primary)
```

| Tier | Owns | Examples | Who reads it |
|---|---|---|---|
| **Global** | Raw values | `--blue-500: #3B82F6`, `--space-4: 1rem`, `--radius-md: 0.5rem` | Aliases only |
| **Alias** | Roles | `--color-primary: var(--blue-500)`, `--color-error: var(--red-500)`, `--z-modal: 50` | Components |
| **Component** | Overrides | `--button-bg-primary: var(--color-primary)` | One component only (opt-in) |

Themes (dark, brand variants) **only redefine aliases**.

---

## Token categories every system needs

| Category | Examples | Notes |
|---|---|---|
| Color | `--color-bg`, `--color-surface`, `--color-border`, `--color-text-primary`, `--color-text-muted`, `--color-primary`, `--color-error`, `--color-success`, `--color-warning`, `--color-info` | + `*-hover`, `*-subtle`, `*-strong`, `*-foreground` |
| Typography | `--font-family-sans`, `--font-size-{xs..3xl}`, `--font-weight-{regular,medium,semibold,bold}`, `--line-height-{tight,normal,relaxed}` | Bind h1/h2/… in component CSS, not in tokens |
| Space | `--spacing-{0,1,2,3,4,5,6,8,10,12,16,20,24}` | 4 px or 8 px scale; powers of 2 |
| Radius | `--radius-{xs,sm,md,lg,xl,full}` | full = 9999 px |
| Shadow / elevation | `--shadow-{xs,sm,md,lg,xl,focus}` | Focus shadow is part of this set |
| Z-index | `--z-{base,dropdown,sticky,fixed,modal,popover,toast,tooltip}` | Single source of truth |
| Motion | `--duration-{fast,base,slow}`, `--easing-{out,in,in-out}` | Honor `prefers-reduced-motion` |
| Breakpoints | `--bp-{sm,md,lg,xl,2xl}` | Single source of truth; same in JS and CSS |

---

## Naming convention

`--{category}-{role}[-{prominence}][-{state}]`

| OK | Bad | Why |
|---|---|---|
| `--color-text-primary` | `--color-black-strong` | Role, not hue |
| `--color-error-subtle` | `--color-red-light` | Role + prominence axis |
| `--color-primary-foreground` | `--color-primary-text` | `foreground` is the shadcn / Radix convention (paired with `*-background`) |
| `--spacing-4` | `--spacing-md` | Numeric scale beats t-shirt sizes for spacing — finer granularity |
| `--font-size-md` | `--font-size-base` | T-shirt scale is fine for typography (fewer steps) |
| `--z-modal` | `--z-50` | Role, not value |

---

## Theming

A theme is **a redefinition of aliases**, nothing more.

```css
/* tokens.css — globals */
:root {
  --blue-500: #3B82F6;
  --slate-50:  #F8FAFC;
  --slate-900: #0F172A;
}

/* tokens.css — light theme aliases (default) */
:root {
  --color-bg: var(--slate-50);
  --color-text-primary: var(--slate-900);
  --color-primary: var(--blue-500);
}

/* tokens.css — dark theme aliases */
[data-theme='dark'] {
  --color-bg: var(--slate-900);
  --color-text-primary: var(--slate-50);
  --color-primary: var(--blue-500);   /* same global — only the role changes per theme */
}
```

Rules:

- Switch via `data-theme` (or `class`) on `<html>` / `<body>`. Avoid media-query-only themes — users override the system in product preferences.
- Never set tokens on a leaf node — themes propagate down the cascade.
- Test every theme with `prefers-contrast: more` and a forced-colors mode (Windows High Contrast).
- Storybook should expose a theme switcher in toolbar and render every story in both themes.

---

## Tailwind v4 / `@theme inline` pattern

When using Tailwind v4 + shadcn/ui, the bridge is:

```css
/* globals.css */
@theme inline {
  --color-primary: var(--color-primary);          /* alias → tailwind class `bg-primary` */
  --color-primary-foreground: var(--color-primary-foreground);
  --radius-md: var(--radius-md);
  --font-sans: var(--font-family-sans);
}
```

- `tokens.css` owns the values.
- `@theme inline { … }` aliases them to Tailwind names — `bg-primary`, `text-primary-foreground`, `rounded-md`.
- Components write `bg-primary`, never `bg-[#…]` and never `var(--color-primary)` directly in JSX.

---

## TypeScript token files

A `tokens.ts` that mirrors `tokens.css` by hand is **a parallel source of truth** that will drift in three weeks.

If JS / TS needs token values at runtime (data viz, canvas, charts):

1. Read them with `getComputedStyle(document.documentElement).getPropertyValue('--color-primary')`.
2. Or generate `tokens.ts` from `tokens.css` via a build step (e.g. `style-dictionary`).

Never maintain both by hand.

---

## Audit checklist

Walk the library with this list:

```
[ ] Globals defined in one place; values only, no roles.
[ ] Aliases defined in one place; reference globals only; named by role.
[ ] Themes redefine aliases only.
[ ] Component CSS / JSX references aliases only (or Tailwind utilities backed by aliases).
[ ] No hex / RGB / HSL literals in any component file.
[ ] No `!important` outside reduced-motion / forced-colors.
[ ] No inline `style={{ color, background, border }}` — use class + token.
[ ] Z-index has its own token scale; no `z-[N]` arbitrary values.
[ ] Spacing follows a single numeric scale.
[ ] Radius / shadow / motion have their own token sets.
[ ] No parallel TS / JSON token file out of sync with CSS.
[ ] Dark theme covered and tested (Storybook toolbar).
[ ] Forced-colors / high-contrast not broken.
```

Anything failing → P1 finding.

---

## Output format for an audit

For each finding:

```
[P1] Hex literal in component
  File: src/components/ui/foo.tsx:42
  Found: color: '#3B82F6'
  Fix:   replace with `text-primary` (Tailwind) backed by --color-primary
```

`P0` = blocks shipping. `P1` = fix this session. `P2` = polish.

---

## Anti-pattern hall of fame

- **`--color-primary-100`, `--color-primary-200`, … `--color-primary-900`**: this is the global tier wearing alias clothing. Aliases name *roles*, not a scale.
- **`var(--color-primary, #3B82F6)` fallbacks everywhere**: the fallback is a parallel source of truth. Set the variable; don't shadow-default it.
- **Component reading `--blue-500`**: skips the alias tier. Forces brand re-skin to touch every component.
- **Storybook story written with `style={{ color: '#fff' }}`**: a story is a consumer — same rules apply.
- **Tailwind arbitrary value `bg-[#3B82F6]`**: identical sin to a hex literal.
- **A `Theme` enum in TS that lists `Light`, `Dark` but the runtime switch is class-based**: TS theme name and DOM attribute must match exactly; otherwise dev tools lie.
