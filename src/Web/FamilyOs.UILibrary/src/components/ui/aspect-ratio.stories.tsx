import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { AspectRatio } from './aspect-ratio';

const meta: Meta<typeof AspectRatio> = {
  title: 'Atoms/AspectRatio',
  component: AspectRatio,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof AspectRatio>;

export const SixteenNine: Story = {
  render: () => (
    <div className="w-80">
      <AspectRatio ratio={16 / 9} className="rounded-md bg-muted">
        <div className="flex size-full items-center justify-center text-sm text-muted-foreground">16:9</div>
      </AspectRatio>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('16:9')).toBeInTheDocument();
  },
};
