import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { SidebarInsetBlock } from './sidebar-inset-block';
import { Icon } from '../ui/icon';
import { Button } from '../ui/button';

const sections = [
  {
    title: 'Coaching',
    items: [
      { id: 'runs', label: 'Runs', icon: <Icon name="log-in" />, isActive: true },
      { id: 'levers', label: 'Levers', icon: <Icon name="log-out" /> },
    ],
  },
];

const meta: Meta<typeof SidebarInsetBlock> = {
  title: 'Blocks/SidebarInsetBlock',
  component: SidebarInsetBlock,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof SidebarInsetBlock>;

export const WithBreadcrumbs: Story = {
  args: {
    brand: <span className="font-bold">Wow PvE</span>,
    sections,
    user: { name: 'Florian', role: 'Mage Fire' },
    crumbs: [
      { label: 'Home', href: '/' },
      { label: 'Runs', href: '/runs' },
      { label: 'Ara-Kara +18' },
    ],
    headerActions: <Button variant="outline" size="sm">Export</Button>,
    children: <div className="text-sm text-muted-foreground">Inset content goes here.</div>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Ara-Kara +18')).toBeInTheDocument();
    await expect(canvas.getByText('Export')).toBeInTheDocument();
  },
};
