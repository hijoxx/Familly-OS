---
name: design-system-component-api
description: React component API rules for a design system — variant union, sizes, asChild, forwardRef / ref-as-prop, controlled vs uncontrolled, slots vs prop explosion, naming. Use when adding a new component, refactoring an existing one, or auditing API drift across a library. Pairs with `design-system-tokens` (visual layer) and `design-system-audit` (broader maturity).
---

# Skill: Design System — Component API

**Focus:** the React-specific contract every leaf in a UI library must honor so consumers can compose, theme, and test without surprises.

Distilled from Radix, shadcn/ui, Polaris, Carbon React, Material Web Components, and the patterns mature libraries converge on after a couple of major-version migrations.

---

## The 12 hard rules (refuse on sight)

1. **No `React.forwardRef` (or React 19 ref-as-prop).** Every leaf component must accept a ref. Lib authors don't get to decide whether consumers need it.
2. **No `className` accepted and merged.** Consumers must be able to extend layout / spacing. Merge via `cn()` (clsx + tailwind-merge) — never overwrite blindly.
3. **Prop named after a value, not a role.** `color="red"`, `tone="blue"` — wrong. Use `variant="danger"` / `tone="error"`.
4. **Boolean-prop explosion.** `<Button primary secondary danger ghost />` — wrong. One `variant: 'primary' | 'secondary' | 'ghost' | 'danger'` union.
5. **Two props that can disagree.** `<Input value={a} defaultValue={b} />`, `<Button disabled onClick={fn} />` — pick one source of truth or guard at the type level.
6. **Component owning app-level state.** Library components are presentational + accept callbacks / refs / children. No `useNavigate`, no Redux selectors, no `fetch`, no `useSWR` / `useQuery`.
7. **Missing `asChild` on element-bearing atoms.** Button, Badge, IconButton, Tag — anything that wraps a single element — should accept `asChild` so consumers can swap the host (e.g. render Button as an `<a>`).
8. **Heavy organism without slots.** A Modal that takes 12 string props (`title`, `subtitle`, `primaryActionLabel`, `secondaryActionLabel`, …) is wrong. Use `header` / `footer` / `actions` / `children` slots.
9. **Form input without label association.** Every form-ish component needs an `id` ↔ `htmlFor` wiring or a `label` prop that renders both. `aria-label` is a fallback, not the default.
10. **Loading state hidden in a sibling.** If a component can be in a loading state, it owns it: `loading?: boolean` (or `isLoading` — pick one and apply uniformly). Don't ask consumers to stack a `<Skeleton>` on top.
11. **Variant cardinality > 6 without a documented design rationale.** If `variant` has 10+ values, the prop is doing two jobs. Split into two orthogonal axes (`variant` × `tone`) — or **document the deliberate collapse in a code comment** ("collapsed to avoid prop-explosion") so the next reviewer doesn't refactor it back.
12. **Component re-exporting a primitive without adding value.** A `<FamilyOs.Div>` wrapping `<div>` is a leak. Wrap when you add tokens, a11y, slots, or behavior — not by reflex.

---

## API recipes

### Variants & sizes

```tsx
const buttonVariants = cva(
  'inline-flex items-center justify-center …',
  {
    variants: {
      variant: {
        primary:   'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost:     'hover:bg-accent hover:text-accent-foreground',
        danger:    'bg-destructive text-destructive-foreground hover:bg-destructive/90',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4',
        lg: 'h-12 px-6 text-lg',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}
```

- Default variant + size are explicit.
- Variant union has 4–6 entries. More → split axes.
- Size scale: `sm | md | lg` (add `xs`, `xl` only if a real consumer demands it).

### Two orthogonal axes (when needed)

If `variant × tone` would be 12+ compound values, split:

```tsx
variants: {
  variant: { solid: '…', outline: '…', ghost: '…' },
  tone:    { neutral: '…', primary: '…', success: '…', error: '…' },
},
compoundVariants: [
  { variant: 'outline', tone: 'primary', class: 'border-primary text-primary' },
  …
],
```

If the matrix has fewer than 6 used combos, collapse them into one `variant` union and **comment why** in the file header. Future you will thank you.

### Slot-based organisms

```tsx
<Modal
  isOpen={open}
  onClose={close}
  header={<Modal.Title>Confirm</Modal.Title>}
  footer={<Button onClick={confirm}>OK</Button>}
>
  <p>Are you sure?</p>
</Modal>
```

Slots over props. Slots compose; string props don't.

### Controlled vs uncontrolled

Every form-ish atom accepts both:

```tsx
<Input value={x} onChange={setX} />              // controlled
<Input defaultValue="hello" />                   // uncontrolled
```

Internally:

```tsx
const isControlled = value !== undefined;
const [internal, setInternal] = useState(defaultValue);
const current = isControlled ? value : internal;
```

Don't accept both `value` and `defaultValue` simultaneously — type it so consumers can't.

### `asChild` pattern (Radix Slot)

```tsx
const Comp = asChild ? Slot : 'button';
return <Comp ref={ref} className={cn(buttonVariants(…), className)} {...props} />;
```

Lets a consumer write:

```tsx
<Button asChild variant="primary">
  <Link to="/dashboard">Go</Link>
</Button>
```

### Naming

| Kind | Pattern | Example |
|---|---|---|
| Component | PascalCase | `KeyBadge`, `SearchBar` |
| Props | camelCase | `onChange`, `isOpen`, `ariaLabel` |
| Variant strings | lowercase | `'primary' \| 'ghost'` |
| Event handlers | `on{Verb}` | `onSubmit`, `onClose`, `onSelect` |
| Boolean state | `is{State}` | `isOpen`, `isLoading` — avoid bare `loading` ambiguity |
| Refs / generics | `T`, `TElement`, `TValue` | Standard React idiom |
| Compound parts | `Component.Part` | `<Modal.Title>`, `<Card.Header>` |

---

## Atomic layer rules

A component lives at the **lowest layer where it makes sense**.

| Layer | Examples | Allowed deps |
|---|---|---|
| Atom | Button, Input, Icon, Tag, Badge, Avatar, Spinner, Kbd | Tokens, primitives (Slot, Radix primitives) |
| Molecule | SearchBar, DatePicker, FormField, Breadcrumbs, Pagination | Atoms |
| Organism | Navbar, Modal, DataTable, Card, Sidebar | Atoms + Molecules |
| Template | AppShell, PageLayout, EmptyState, ErrorBoundary | Anything; accepts slots |

Hard rules:

- Atoms cannot import molecules (or anything higher).
- Molecules cannot import organisms.
- Templates accept everything but contain no data fetching.
- If a "leaf" component imports another component, it's a molecule.

---

## Accessibility contract per component family

| Family | Must |
|---|---|
| Button-like | `<button type=…>` or asChild → real semantic, focus ring, disabled honored, icon-only requires `aria-label` |
| Input-like | Label association via `htmlFor` / `id`, `aria-invalid` on error, `aria-describedby` → hint / error |
| Disclosure (Accordion, Collapsible) | `aria-expanded`, `aria-controls`, keyboard arrows |
| Dialog | Focus trap, `aria-modal="true"`, ESC closes, focus returns on close — use Radix |
| Menu / DropdownMenu | `role="menu"`, item roles, ↑ ↓ navigation, Home / End — use Radix |
| Tabs | `role="tablist"`, `aria-selected`, `aria-controls`, arrow navigation — use Radix |
| Alert / Toast | `role="alert"` (assertive) or `role="status"` (polite) |
| Nav | `<nav aria-label="…">` |

Refuse a custom dialog / menu / tabs that re-implements ARIA from scratch — Radix is the right answer.

---

## Audit checklist

```
[ ] forwardRef (or React 19 ref prop) on every leaf component.
[ ] className accepted, merged via cn().
[ ] variant union exists; no boolean-prop explosion.
[ ] variant cardinality ≤ 6, or documented rationale for higher.
[ ] sizes follow sm/md/lg (or xs..xl only if needed).
[ ] asChild on element-bearing atoms (Button, Badge, IconButton, Tag).
[ ] No app-level dependencies (router, store, fetch).
[ ] Slot-based API on organisms (no string-prop explosion).
[ ] Controlled + uncontrolled on form atoms.
[ ] Loading state owned by the component, not the consumer.
[ ] ARIA contract for the relevant family (button / input / dialog / menu / tabs / alert / nav).
[ ] Component lives at the lowest sensible atomic layer.
[ ] No duplicate component (same role) in app vs. library.
```

---

## Output format for an audit

```
[P1] Boolean-prop explosion
  File: src/components/ui/alert.tsx
  Found: <Alert success info warning error />
  Fix:   collapse into variant: 'success' | 'info' | 'warning' | 'error'
```

`P0` = blocks shipping. `P1` = fix this session. `P2` = polish.
