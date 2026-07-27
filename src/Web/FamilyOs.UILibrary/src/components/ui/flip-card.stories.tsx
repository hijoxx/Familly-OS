import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { FlipCard } from './flip-card';

const meta: Meta<typeof FlipCard> = {
  title: 'Organisms/FlipCard',
  component: FlipCard,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof FlipCard>;

export const ClickToFlip: Story = {
  render: () => (
    <FlipCard
      trigger="click"
      className="size-48"
      front={
        <div className="flex size-full items-center justify-center rounded-md border border-border bg-card text-card-foreground">
          Front
        </div>
      }
      back={
        <div className="flex size-full items-center justify-center rounded-md border border-border bg-primary text-primary-foreground">
          Back
        </div>
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Front')).toBeInTheDocument();
  },
};
