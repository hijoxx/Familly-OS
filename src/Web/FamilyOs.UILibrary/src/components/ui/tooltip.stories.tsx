import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

function TooltipFixture({ side }: { side: TooltipSide }) {
  return (
    <TooltipProvider>
      <Tooltip delayDuration={0}>
        <TooltipTrigger className="rounded-md border border-border px-3 py-1.5">
          Hover ({side})
        </TooltipTrigger>
        <TooltipContent side={side}>Tip from the {side}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

const meta: Meta<typeof Tooltip> = {
  title: 'Molecules/Tooltip',
  component: Tooltip,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Top: Story = {
  render: () => <TooltipFixture side="top" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Hover (top)')).toBeInTheDocument();
  },
};

export const Right: Story = { render: () => <TooltipFixture side="right" /> };
export const Bottom: Story = { render: () => <TooltipFixture side="bottom" /> };
export const Left: Story = { render: () => <TooltipFixture side="left" /> };
