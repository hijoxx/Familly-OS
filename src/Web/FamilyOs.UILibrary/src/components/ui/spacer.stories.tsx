import type { Meta, StoryObj } from '@storybook/react';
import { Spacer } from './spacer';

const meta = {
  title: 'Atoms/Spacer',
  component: Spacer,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'radio', options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] },
    axis: { control: 'radio', options: ['horizontal', 'vertical'] },
  },
} satisfies Meta<typeof Spacer>;

export default meta;
type Story = StoryObj<typeof meta>;

const VerticalDemo = ({ size }: { size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' }) => (
  <div className="w-64 rounded-md border border-border bg-card p-3 text-sm">
    <p>Above</p>
    <Spacer size={size} />
    <p>Below</p>
  </div>
);

export const Vertical: Story = { render: () => <VerticalDemo size="md" /> };

export const Large: Story = { render: () => <VerticalDemo size="xl" /> };

export const Horizontal: Story = {
  render: () => (
    <div className="flex items-center rounded-md border border-border bg-card p-3 text-sm">
      <span>Left</span>
      <Spacer axis="horizontal" size="lg" />
      <span>Right</span>
    </div>
  ),
};
