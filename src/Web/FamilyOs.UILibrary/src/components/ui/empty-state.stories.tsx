import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { EmptyState } from './empty-state';

const meta: Meta<typeof EmptyState> = {
  title: 'Templates/EmptyState',
  component: EmptyState,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: 'No runs yet',
    description: 'Import your first combat log to start coaching.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('No runs yet')).toBeInTheDocument();
  },
};
