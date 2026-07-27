import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { SidebarLayoutBlock } from './sidebar-layout-block';
import { Icon } from '../ui/icon';

const sections = [
  {
    title: 'Foyer',
    items: [
      { id: 'runs', label: 'Runs', icon: <Icon name="log-in" />, isActive: true },
      { id: 'levers', label: 'Levers', icon: <Icon name="log-out" /> },
      { id: 'players', label: 'Players', icon: <Icon name="log-in" /> },
    ],
  },
  {
    title: 'Admin',
    items: [{ id: 'settings', label: 'Settings', icon: <Icon name="log-out" /> }],
  },
];

const meta: Meta<typeof SidebarLayoutBlock> = {
  title: 'Blocks/SidebarLayoutBlock',
  component: SidebarLayoutBlock,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof SidebarLayoutBlock>;

export const Default: Story = {
  args: {
    brand: <span className="font-bold">FamilyOs</span>,
    sections,
    user: { name: 'Florian', role: 'Mage Fire' },
    header: <span className="text-sm font-medium">Runs · Prioritaire</span>,
    children: <div className="text-sm text-muted-foreground">Main content here.</div>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('FamilyOs')).toBeInTheDocument();
    await expect(canvas.getByText('Main content here.')).toBeInTheDocument();
  },
};

export const Collapsed: Story = {
  args: {
    brand: <span className="font-bold">FamilyOs</span>,
    sections,
    user: { name: 'Florian', role: 'Mage Fire' },
    defaultCollapsed: true,
    children: <div>Main</div>,
  },
};
