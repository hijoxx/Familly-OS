import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Progress } from './progress';

const meta: Meta<typeof Progress> = {
  title: 'Atoms/Progress',
  component: Progress,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Progress>;

export const Empty: Story = { args: { value: 0, className: 'w-64' } };
export const Quarter: Story = { args: { value: 25, className: 'w-64' } };
export const Half: Story = {
  args: { value: 50, className: 'w-64' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
  },
};
export const ThreeQuarters: Story = { args: { value: 75, className: 'w-64' } };
export const Complete: Story = { args: { value: 100, className: 'w-64' } };

export const Catalogue: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-3 p-4">
      {[0, 25, 50, 75, 100].map((v) => (
        <div key={v} className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">{v}%</span>
          <Progress value={v} />
        </div>
      ))}
    </div>
  ),
};
