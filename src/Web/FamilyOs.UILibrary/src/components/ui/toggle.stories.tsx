import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Toggle } from './toggle';

const meta: Meta<typeof Toggle> = {
  title: 'Atoms/Toggle',
  component: Toggle,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Toggle>;

export const Default: Story = {
  args: { 'aria-label': 'Bold', children: 'B' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Bold' });
    await expect(btn).toHaveAttribute('data-state', 'off');
    await userEvent.click(btn);
    await expect(btn).toHaveAttribute('data-state', 'on');
  },
};
