import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

// Single flat config shared by every JS/TS workspace. Each workspace's
// `eslint .` walks up the tree and resolves this file.
export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/storybook-static/**',
      '**/coverage/**',
      '**/.turbo/**',
      '**/playwright-report/**',
      '**/test-results/**',
      '**/*.d.ts',
      // tsc -b emits .js/.js.map next to the .tsx sources (no outDir on the
      // libs) — those are build artifacts, not lintable source. Mirrors .gitignore.
      'src/Web/**/src/**/*.js',
      'src/Web/**/src/**/*.js.map',
      'src/Web/vendor-shims/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2023,
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs['recommended-latest'].rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      // shadcn/ui primitives commonly re-type a Radix prop set as an empty
      // interface extending a single supertype — keep that allowed.
      '@typescript-eslint/no-empty-object-type': [
        'error',
        { allowInterfaces: 'with-single-extends' },
      ],
    },
  },
  {
    // Storybook `render` functions legitimately call hooks but aren't named
    // like components, which trips rules-of-hooks.
    files: ['**/*.stories.{ts,tsx}'],
    rules: {
      'react-hooks/rules-of-hooks': 'off',
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      // Dev scripts run in Node but embed browser-context closures
      // (e.g. Playwright page.evaluate), so allow both global sets.
      globals: { ...globals.node, ...globals.browser },
    },
  },
);
