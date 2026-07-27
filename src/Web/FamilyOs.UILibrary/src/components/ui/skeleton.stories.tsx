import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from './skeleton';

const meta: Meta<typeof Skeleton> = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  parameters: { layout: 'centered' },
  argTypes: {
    variant: { control: 'select', options: ['text', 'rectangular', 'circular'] },
  },
};
export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Text: Story = { args: { variant: 'text', width: 240 } };
export const TextMultiline: Story = { args: { variant: 'text', width: 240, lines: 3 } };
export const Circular: Story = { args: { variant: 'circular', width: 48, height: 48 } };
export const Rectangular: Story = { args: { variant: 'rectangular', width: 240, height: 120 } };

export const Card: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <Skeleton variant="circular" width={40} height={40} />
        <div className="flex flex-1 flex-col gap-1">
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" />
        </div>
      </div>
      <Skeleton variant="rectangular" width="100%" height={120} />
      <Skeleton variant="text" lines={3} />
    </div>
  ),
};
