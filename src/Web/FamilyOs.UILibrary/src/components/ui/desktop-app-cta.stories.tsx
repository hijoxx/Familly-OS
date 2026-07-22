import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { DesktopAppCta } from './desktop-app-cta';
import { Icon } from './icon';

const meta: Meta<typeof DesktopAppCta> = {
  title: 'Molecules/DesktopAppCta',
  component: DesktopAppCta,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof DesktopAppCta>;

export const Accent: Story = {
  args: { className: 'w-60' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Get the desktop app')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Download' })).toBeInTheDocument();
  },
};

export const Flat: Story = { args: { variant: 'flat', className: 'w-60' } };

export const WithIcon: Story = {
  args: {
    icon: <Icon name="log-in" />,
    secondaryLabel: 'Learn more',
    className: 'w-60',
  },
};

export const Dismissable: Story = {
  args: { onDismiss: () => undefined, className: 'w-60' },
};
