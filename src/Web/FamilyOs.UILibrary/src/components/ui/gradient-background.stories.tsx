import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { GradientBackground } from './gradient-background';

const meta: Meta<typeof GradientBackground> = {
  title: 'Templates/GradientBackground',
  component: GradientBackground,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof GradientBackground>;

export const Default: Story = {
  render: () => (
    <GradientBackground className="flex h-64 w-full items-center justify-center">
      <span className="rounded-md bg-white/80 px-4 py-2 font-semibold text-slate-900">Hello</span>
    </GradientBackground>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Hello')).toBeInTheDocument();
  },
};
