import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ErrorState } from './error-state';

const meta: Meta<typeof ErrorState> = {
  title: 'Templates/ErrorState',
  component: ErrorState,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof ErrorState>;

export const Default: Story = {
  args: { title: 'Something went wrong', retryLabel: 'Retry' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Something went wrong')).toBeInTheDocument();
  },
};
