import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './resizable';

const meta: Meta<typeof ResizablePanelGroup> = {
  title: 'Organisms/Resizable',
  component: ResizablePanelGroup,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof ResizablePanelGroup>;

export const Horizontal: Story = {
  render: () => (
    <ResizablePanelGroup direction="horizontal" className="h-32 w-96 rounded-md border border-border">
      <ResizablePanel defaultSize={50}>
        <div className="flex size-full items-center justify-center text-sm">Left</div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={50}>
        <div className="flex size-full items-center justify-center text-sm">Right</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Left')).toBeInTheDocument();
    await expect(canvas.getByText('Right')).toBeInTheDocument();
  },
};
