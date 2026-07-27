import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ScrollArea } from './scroll-area';

const meta: Meta<typeof ScrollArea> = {
  title: 'Molecules/ScrollArea',
  component: ScrollArea,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof ScrollArea>;

export const LongList: Story = {
  render: () => (
    <ScrollArea className="h-48 w-64 rounded-md border border-border p-3">
      <ul className="flex flex-col gap-1 text-sm">
        {Array.from({ length: 30 }, (_, i) => (
          <li key={i}>Item {i + 1}</li>
        ))}
      </ul>
    </ScrollArea>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Item 1')).toBeInTheDocument();
  },
};
