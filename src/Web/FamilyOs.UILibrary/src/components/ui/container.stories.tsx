import type { Meta, StoryObj } from '@storybook/react';
import { Container } from './container';

const meta = {
  title: 'Templates/Container',
  component: Container,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md', 'lg', 'xl', 'full'] },
    centered: { control: 'boolean' },
    padding: { control: 'boolean' },
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

const Demo = ({ label }: { label: string }) => (
  <div className="rounded-lg border border-dashed border-border bg-muted/40 p-8 text-center text-sm text-muted-foreground">
    {label}
  </div>
);

export const Default: Story = {
  args: { children: <Demo label="Container — default (lg, centered, padded)" /> },
};

export const Small: Story = {
  args: { size: 'sm', children: <Demo label="size=sm" /> },
};

export const ExtraLarge: Story = {
  args: { size: 'xl', children: <Demo label="size=xl" /> },
};

export const FullWidth: Story = {
  args: { size: 'full', padding: false, children: <Demo label="size=full, padding=false" /> },
};
