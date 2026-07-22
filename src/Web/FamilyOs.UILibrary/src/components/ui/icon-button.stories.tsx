import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { IconButton } from './icon-button';
import { Icon } from './icon';

const meta: Meta<typeof IconButton> = {
  title: 'Atoms/IconButton',
  component: IconButton,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof IconButton>;

export const Ghost: Story = {
  args: { icon: <Icon name="log-out" />, 'aria-label': 'Logout', variant: 'ghost' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText('Logout')).toBeInTheDocument();
  },
};
