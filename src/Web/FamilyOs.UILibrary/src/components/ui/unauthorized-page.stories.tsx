import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { UnauthorizedPage } from './unauthorized-page';

const meta: Meta<typeof UnauthorizedPage> = {
  title: 'Templates/UnauthorizedPage',
  component: UnauthorizedPage,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof UnauthorizedPage>;

export const Unauthorized: Story = {
  args: {
    kind: 401,
    title: 'Please sign in',
    description: 'You need to log in to see this page.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Please sign in')).toBeInTheDocument();
  },
};

export const Forbidden: Story = {
  args: {
    kind: 403,
    title: 'Access denied',
    description: 'You do not have permission.',
  },
};
