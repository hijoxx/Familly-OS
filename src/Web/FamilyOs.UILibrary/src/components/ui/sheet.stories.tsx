import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet';

type SheetSide = 'top' | 'right' | 'bottom' | 'left';

function SheetFixture({ side }: { side: SheetSide }) {
  return (
    <Sheet>
      <SheetTrigger>Open {side}</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Slide-in from {side}.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}

const meta: Meta<typeof Sheet> = {
  title: 'Organisms/Sheet',
  component: Sheet,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Sheet>;

export const Right: Story = {
  render: () => <SheetFixture side="right" />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByText('Open right'));
    await expect(await within(document.body).findByText('Filters')).toBeInTheDocument();
  },
};

export const Left: Story = { render: () => <SheetFixture side="left" /> };
export const Top: Story = { render: () => <SheetFixture side="top" /> };
export const Bottom: Story = { render: () => <SheetFixture side="bottom" /> };
