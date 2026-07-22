import type { Meta, StoryObj } from '@storybook/react';
import { PageLayout } from './page-layout';
import { Button } from './button';

const meta = {
  title: 'Templates/PageLayout',
  component: PageLayout,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const Body = () => (
  <div className="rounded-md border border-dashed border-border p-6 text-sm text-muted-foreground">
    Main content area.
  </div>
);

const Sidebar = () => (
  <div className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
    Sidebar
  </div>
);

export const Default: Story = {
  args: {
    title: 'Dashboard',
    subtitle: 'Overview of your runs this week.',
    children: <Body />,
  },
};

export const WithActions: Story = {
  args: {
    title: 'Runs',
    subtitle: 'All recent dungeon runs.',
    headerActions: <Button>New run</Button>,
    children: <Body />,
  },
};

export const WithSidebar: Story = {
  args: {
    title: 'Coaching',
    sidebar: <Sidebar />,
    children: <Body />,
  },
};

export const SidebarRight: Story = {
  args: {
    title: 'Coaching',
    sidebar: <Sidebar />,
    sidebarPosition: 'right',
    children: <Body />,
  },
};
