import type { Meta, StoryObj } from '@storybook/react';
import { Divider } from './divider';

const meta = {
  title: 'Atoms/Divider',
  component: Divider,
  tags: ['autodocs'],
  argTypes: {
    orientation: { control: 'radio', options: ['horizontal', 'vertical'] },
    variant: { control: 'radio', options: ['solid', 'dashed', 'dotted'] },
    spacing: { control: 'radio', options: ['none', 'sm', 'md', 'lg'] },
    label: { control: 'text' },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="w-80 rounded-md border border-border bg-card p-4 text-sm">
    <p>Top content</p>
    {children}
    <p>Bottom content</p>
  </div>
);

export const Solid: Story = { render: (args) => <Frame><Divider {...args} /></Frame> };

export const Dashed: Story = {
  args: { variant: 'dashed' },
  render: (args) => <Frame><Divider {...args} /></Frame>,
};

export const Labeled: Story = {
  args: { label: 'OR' },
  render: (args) => <Frame><Divider {...args} /></Frame>,
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className="flex h-24 items-stretch gap-3">
      <span className="self-center text-sm">Left</span>
      <Divider {...args} />
      <span className="self-center text-sm">Right</span>
    </div>
  ),
};
