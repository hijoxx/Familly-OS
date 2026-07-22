import type { Meta, StoryObj } from '@storybook/react';
import { Stack } from './stack';

const meta = {
  title: 'Templates/Stack',
  component: Stack,
  tags: ['autodocs'],
  argTypes: {
    direction: { control: 'radio', options: ['horizontal', 'vertical'] },
    align: { control: 'radio', options: ['start', 'center', 'end', 'stretch'] },
    justify: { control: 'radio', options: ['start', 'center', 'end', 'between', 'around', 'evenly'] },
    spacing: { control: 'radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    wrap: { control: 'boolean' },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

const Card = ({ n }: { n: number }) => (
  <div className="rounded-md border border-border bg-card px-4 py-2 text-sm">Item {n}</div>
);

export const Vertical: Story = {
  args: {
    direction: 'vertical',
    spacing: 'md',
    children: [<Card key={1} n={1} />, <Card key={2} n={2} />, <Card key={3} n={3} />],
  },
};

export const Horizontal: Story = {
  args: {
    direction: 'horizontal',
    spacing: 'md',
    children: [<Card key={1} n={1} />, <Card key={2} n={2} />, <Card key={3} n={3} />],
  },
};

export const HorizontalBetween: Story = {
  args: {
    direction: 'horizontal',
    spacing: 'md',
    justify: 'between',
    align: 'center',
    children: [<Card key={1} n={1} />, <Card key={2} n={2} />, <Card key={3} n={3} />],
  },
};

export const WrappedTags: Story = {
  args: {
    direction: 'horizontal',
    spacing: 'sm',
    wrap: true,
    children: Array.from({ length: 12 }).map((_, i) => <Card key={i} n={i + 1} />),
  },
};
