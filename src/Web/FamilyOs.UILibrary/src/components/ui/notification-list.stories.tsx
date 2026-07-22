import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { NotificationList } from './notification-list';

const meta: Meta<typeof NotificationList> = {
  title: 'Organisms/NotificationList',
  component: NotificationList,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof NotificationList>;

export const Stack: Story = {
  args: {
    items: [
      { id: '1', title: 'Run analyzed', description: 'Ara-Kara +18 — 4 stops missed.' },
      { id: '2', title: 'New cohort percentile', description: 'You moved to top 12%.' },
      { id: '3', title: 'Coach lever updated', description: 'Pull #3 — burst window 12s before P2.' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Run analyzed')).toBeInTheDocument();
    await expect(canvas.getByText('New cohort percentile')).toBeInTheDocument();
  },
};
