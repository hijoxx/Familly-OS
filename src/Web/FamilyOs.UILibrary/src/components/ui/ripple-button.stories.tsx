import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { RippleButton } from './ripple-button';

const meta: Meta<typeof RippleButton> = {
  title: 'Atoms/RippleButton',
  component: RippleButton,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof RippleButton>;

export const Primary: Story = {
  args: { variant: 'primary', children: 'Click me' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Click me' });
    await expect(btn).toBeInTheDocument();
    await userEvent.click(btn);
  },
};
