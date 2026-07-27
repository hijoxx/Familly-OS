import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  // .tsx only on purpose: `tsc -b` emits .js artifacts next to sources (gitignored,
  // see top-level .gitignore), and indexing both produces duplicate story IDs.
  stories: ["../src/**/*.mdx", "../src/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-a11y",
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {},
  typescript: {
    reactDocgen: "react-docgen-typescript",
  },
};

export default config;
