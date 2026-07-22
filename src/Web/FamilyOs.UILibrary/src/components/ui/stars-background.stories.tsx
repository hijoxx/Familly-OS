import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { StarsBackground } from './stars-background';

const meta: Meta<typeof StarsBackground> = {
  title: 'Templates/StarsBackground',
  component: StarsBackground,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof StarsBackground>;

export const Dark: Story = {
  render: () => (
    <StarsBackground className="flex h-64 w-full items-center justify-center bg-slate-900 text-white">
      <span>Coaching night</span>
    </StarsBackground>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Coaching night')).toBeInTheDocument();
  },
};
