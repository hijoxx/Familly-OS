import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Badge } from './badge';

const variants = ['default', 'primary', 'success', 'warning', 'error', 'info'] as const;

const meta: Meta<typeof Badge> = {
  title: 'Atoms/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md'] },
  },
};
export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = {
  args: { children: 'Default' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Default')).toBeInTheDocument();
  },
};

export const Primary: Story = { args: { children: 'Primary', variant: 'primary' } };
export const Success: Story = { args: { children: 'Success', variant: 'success' } };
export const Warning: Story = { args: { children: 'Warning', variant: 'warning' } };
export const Error: Story = { args: { children: 'Error', variant: 'error' } };
export const Info: Story = { args: { children: 'Info', variant: 'info' } };

export const WithDot: Story = { args: { children: 'Live', variant: 'success', dot: true } };

export const Catalogue: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2 p-4">
      {variants.map((v) => (
        <Badge key={v} variant={v}>{v}</Badge>
      ))}
    </div>
  ),
};
