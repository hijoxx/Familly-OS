import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Slider } from './slider';

const meta: Meta<typeof Slider> = {
  title: 'Atoms/Slider',
  component: Slider,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Slider>;

export const Single: Story = {
  args: { defaultValue: [50], max: 100, step: 1, 'aria-label': 'Volume', className: 'w-64' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('slider')).toHaveAttribute('aria-valuenow', '50');
  },
};

export const Range: Story = {
  args: { defaultValue: [20, 80], max: 100, step: 1, 'aria-label': 'Range', className: 'w-64' },
};

export const Stepped: Story = {
  args: { defaultValue: [40], max: 100, step: 10, 'aria-label': 'Stepped', className: 'w-64' },
};

export const Disabled: Story = {
  args: { defaultValue: [50], max: 100, disabled: true, 'aria-label': 'Disabled', className: 'w-64' },
};
