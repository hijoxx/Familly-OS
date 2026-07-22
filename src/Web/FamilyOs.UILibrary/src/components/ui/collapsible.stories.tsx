import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';

const meta: Meta<typeof Collapsible> = {
  title: 'Molecules/Collapsible',
  component: Collapsible,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Collapsible>;

export const Default: Story = {
  render: () => (
    <Collapsible className="w-64">
      <CollapsibleTrigger className="rounded-md border border-border px-3 py-1.5">
        Toggle details
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 rounded-md border border-border p-3 text-sm">
        Hidden body content.
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Toggle details'));
    await expect(canvas.getByText('Hidden body content.')).toBeInTheDocument();
  },
};
