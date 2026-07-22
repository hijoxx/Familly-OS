import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Sidebar } from './sidebar';
import { Icon } from './icon';

const meta: Meta<typeof Sidebar> = {
  title: 'Organisms/Sidebar',
  component: Sidebar,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof Sidebar>;

export const Default: Story = {
  args: {
    logo: <span className="font-bold">Wow PvE</span>,
    sections: [
      {
        title: 'Coaching',
        items: [
          { id: 'runs', label: 'Runs', icon: <Icon name="log-in" />, isActive: true },
          { id: 'levers', label: 'Levers', icon: <Icon name="log-in" /> },
        ],
      },
    ],
    user: { name: 'Florian', role: 'Mage Fire' },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Wow PvE')).toBeInTheDocument();
  },
};
