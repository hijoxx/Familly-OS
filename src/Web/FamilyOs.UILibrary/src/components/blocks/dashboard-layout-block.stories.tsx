import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { DashboardLayoutBlock } from './dashboard-layout-block';
import { Icon } from '../ui/icon';
import { Button } from '../ui/button';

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
    title: 'Library',
    items: [
      { id: 'spells', label: 'Spells', icon: <Icon name="log-out" /> },
      { id: 'événements', label: 'Événements', icon: <Icon name="log-in" /> },
    ],
  },
];

const meta: Meta<typeof DashboardLayoutBlock> = {
  title: 'Blocks/DashboardLayoutBlock',
  component: DashboardLayoutBlock,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof DashboardLayoutBlock>;

export const Default: Story = {
  args: {
    brand: <span className="text-lg font-bold">FamilyOs</span>,
    sections,
    user: { name: 'Florian', role: 'Mage Fire' },
    crumbs: [
      { label: 'Foyer', href: '/planning' },
      { label: 'Runs' },
    ],
    headerActions: <Button variant="primary" size="sm">New run</Button>,
    sidebarCta: {
      title: 'FamilyOs Desktop',
      description: 'Auto-sync your documents — Win + Mac.',
      primaryLabel: 'Download',
      secondaryLabel: 'Learn more',
    },
    children: <div className="text-sm text-muted-foreground">Dashboard canvas.</div>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('FamilyOs Desktop')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Download' })).toBeInTheDocument();
    await expect(canvas.getByText('Dashboard canvas.')).toBeInTheDocument();
  },
};

export const WithToolbar: Story = {
  args: {
    brand: <span className="text-lg font-bold">FamilyOs</span>,
    sections,
    user: { name: 'Florian', role: 'Mage Fire' },
    crumbs: [{ label: 'Runs' }],
    toolbar: (
      <>
        <Button variant="outline" size="sm">All</Button>
        <Button variant="ghost" size="sm">Timed</Button>
        <Button variant="ghost" size="sm">Untimed</Button>
      </>
    ),
    children: <div>Filtered list…</div>,
  },
};

export const NoCta: Story = {
  args: {
    brand: <span className="text-lg font-bold">FamilyOs</span>,
    sections,
    user: { name: 'Florian', role: 'Mage Fire' },
    sidebarCta: false,
    children: <div>Cleaner sidebar — no nudge.</div>,
  },
};
