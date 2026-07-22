import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { StatsCard } from './stats-card';

const meta: Meta<typeof StatsCard> = {
  title: 'Molecules/StatsCard',
  component: StatsCard,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof StatsCard>;

export const Success: Story = {
  args: { value: '+12%', label: 'vs last week', variant: 'success', progress: 78 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('+12%')).toBeInTheDocument();
  },
};

export const Warning: Story = { args: { value: 4, label: 'wasted kicks', variant: 'warning', progress: 30 } };
