import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { FlipButton } from './flip-button';

const meta: Meta<typeof FlipButton> = {
  title: 'Atoms/FlipButton',
  component: FlipButton,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof FlipButton>;

export const Default: Story = {
  args: { variant: 'primary', front: 'Hover me', back: 'Surprise' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Hover me')).toBeInTheDocument();
  },
};
