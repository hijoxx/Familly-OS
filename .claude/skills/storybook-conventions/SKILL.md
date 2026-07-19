---
name: storybook-conventions
description: Storybook 8 conventions for a UI library — CSF3, autodocs, play functions, a11y addon, Vitest integration, story coverage rules, naming, theming toolbar. Use when adding stories to a new component, auditing an existing Storybook setup, or wiring Storybook into CI. Pairs with `design-system-component-api` and `visual-qa-playwright`.
---

# Skill: Storybook conventions

**Focus:** how a design-system library writes, organizes, and tests stories so that Storybook becomes the canonical playground, the docs site, and the visual / a11y / interaction test bench — without three competing test runners.

Distilled from Storybook 8 docs, the @storybook/addon-vitest migration guide, the CSF3 spec, and patterns mature libraries (Mantine, Chakra v3, shadcn examples) converge on.

---

## The 10 hard rules (refuse on sight)

1. **A component without a story.** Every exported component must have a `<component>.stories.tsx` sibling. Layout primitives (Stack, Grid, Container) too — a 10-line "examples" story is still a story.
2. **`stories` glob too wide.** Pointing Storybook at both `.tsx` and emitted `.js` files duplicates story IDs. `stories: ['../src/**/*.stories.tsx', '../src/**/*.mdx']` only.
3. **`storySort` referencing components that don't exist.** Dead references — clean them.
4. **`addon-a11y` missing.** A design-system Storybook ships the a11y addon. Period.
5. **`addon-vitest` AND `test-runner` both wired.** Pick one. In Storybook 8, the test runner is superseded by `@storybook/addon-vitest` (runs interactions + a11y in Vitest browser mode).
6. **Hex / RGB literal inside a story.** A story is a consumer — same token rules apply. `style={{ color: '#fff' }}` is a violation.
7. **Component using `useNavigate` / `useSWR` in a story.** A story renders presentation. Wire a fake / dummy callback; never reach into the app.
8. **A story without `args` for any interactive prop.** The Controls panel must work for every prop a consumer can pass. If `args: { variant: 'primary' }` is missing, the addon shows undefined.
9. **A `play` function asserting on snapshot strings.** Play functions assert on user-observable behavior (`expect(canvas.getByRole('button')).toHaveAttribute('aria-pressed', 'true')`). Not on internal class names.
10. **No `autodocs` tag and no MDX doc.** A leaf component without auto-generated docs is invisible. Either `tags: ['autodocs']` on the meta, or a colocated `.mdx`.

---

## CSF3 baseline

```tsx
// button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './button';

const meta = {
  title: 'Atoms/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  argTypes: {
    variant:  { control: 'select', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size:     { control: 'radio',  options: ['sm', 'md', 'lg'] },
    isLoading: { control: 'boolean' },
    asChild:  { control: 'boolean' },
  },
  args: {
    variant: 'primary',
    size: 'md',
    children: 'Click me',
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: 'secondary' } };

export const Loading: Story = { args: { isLoading: true } };

export const Danger: Story = { args: { variant: 'danger', children: 'Delete' } };
```

Notes:

- `satisfies Meta<typeof Button>` gives full prop-level inference in `args`.
- `parameters.layout: 'centered'` for atoms / molecules; `'fullscreen'` for templates / pages.
- One story per *meaningful* state — not one per Cartesian-product combo.

---

## Story coverage matrix

For every component, ship at minimum:

| Story | Required for |
|---|---|
| `Default` | Every component |
| Each variant value | Components with a `variant` prop |
| Each size value | Components with a `size` prop |
| `Loading` / `Disabled` | Components with those states |
| `WithIcon` / `IconOnly` | Components that support icon slots |
| `KeyboardNavigation` (play function) | Composite organisms (Menu, Tabs, Dialog, …) |
| `Empty` | Components that take a list |
| `Many` | List / table components (stress test layout) |

Don't bloat: 5–10 stories per atom is plenty. Templates can have 2–3.

---

## Play functions (interaction tests)

Use the Testing Library + Vitest browser-mode runner:

```tsx
import { userEvent, within, expect } from '@storybook/test';

export const OpensMenu: Story = {
  args: { …},
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Open menu' });
    await userEvent.click(trigger);
    expect(await canvas.findByRole('menu')).toBeVisible();
    await userEvent.keyboard('{ArrowDown}');
    expect(canvas.getByRole('menuitem', { name: 'Item 2' })).toHaveFocus();
  },
};
```

Rules:

- Assert on **roles, names, and visible text**. Not on internal classes.
- Always `await` user actions and `findBy*` queries.
- A play function is allowed to fail in CI — that's the point. Treat it as a test, not a demo.

---

## Storybook config skeleton

`.storybook/main.ts`:

```ts
import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.tsx'],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-a11y',          // a11y must be present
    '@chromatic-com/storybook',
    '@storybook/addon-vitest',         // interaction + a11y tests via Vitest browser mode
  ],
  framework: { name: '@storybook/react-vite', options: {} },
  docs: {},
  typescript: { reactDocgen: 'react-docgen-typescript' },
};

export default config;
```

`.storybook/preview.ts`:

```ts
import type { Preview } from '@storybook/react';
import '../src/styles/tokens.css';
import '../src/styles/globals.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'todo' }, // fail on a11y issues once stories are clean
    layout: 'centered',
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#F9FAFB' },
        { name: 'dark', value: '#0F172A' },
      ],
    },
    options: {
      storySort: {
        method: 'alphabetical',
        order: ['Introduction', 'Design Tokens', 'Atoms', 'Molecules', 'Organisms', 'Templates', 'Blocks', 'Pages'],
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Theme',
      defaultValue: 'light',
      toolbar: {
        icon: 'paintbrush',
        items: ['light', 'dark'],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

- Theme toolbar is mandatory once the library supports dark mode.
- `a11y.test` starts at `'todo'`, flips to `'error'` once the library is clean (no known violations).
- Story sort must not reference missing entries.

---

## Naming & title hierarchy

`title: 'Atoms/Button'` not `'button'`, not `'UI/Button'`.

Folders mirror atomic layers:

```
Introduction
Design Tokens
Atoms / Button
Atoms / Icon
Molecules / SearchBar
Molecules / Card
Organisms / Modal
Organisms / DataTable
Templates / AppShell
Blocks / LoginForm
Pages / Dashboard
```

Story export names: `PascalCase` describing the state. `Primary`, `LoadingState`, `WithIcon`, `LongLabel`. Not `Story1` / `Test`.

---

## Theming in stories

Stories must render in both themes. Two options:

1. **Toolbar global** (preferred): the theme switcher in the toolbar swaps `data-theme` on the canvas root. Stories don't need to do anything.
2. **Decorator override**: for one story that must always show dark mode (e.g. a `DarkSurface` example), wrap with a decorator that sets `data-theme="dark"`.

Never hardcode a theme inside a story body.

---

## Audit checklist

```
[ ] Every exported component has a *.stories.tsx.
[ ] CSF3 + satisfies + autodocs on every meta.
[ ] addon-a11y present.
[ ] addon-vitest present (or test-runner — pick one, not both).
[ ] storySort references all real entries; no dead names.
[ ] Theme toolbar configured if the library supports themes.
[ ] No hex / app imports inside any story.
[ ] Variant / size stories cover the full union.
[ ] Composite organisms have at least one play function.
[ ] Background presets match the token palette.
[ ] CI runs `storybook build` + Vitest browser-mode story tests.
```

---

## Output format for an audit

```
[P1] Missing story
  File: src/components/ui/divider.tsx
  Fix:  add divider.stories.tsx with Default + Vertical + Labeled stories.

[P2] Dead storySort entry
  File: .storybook/preview.ts:45
  Found: 'TimePicker' listed in atoms order but no TimePicker exists.
  Fix:   remove the entry.
```
