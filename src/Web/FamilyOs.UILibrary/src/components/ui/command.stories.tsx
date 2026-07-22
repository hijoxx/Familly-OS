import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './command';

const meta: Meta<typeof Command> = {
  title: 'Organisms/Command',
  component: Command,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Command>;

export const SpecPicker: Story = {
  render: () => (
    <Command className="w-72 rounded-md border border-border">
      <CommandInput placeholder="Search spec…" />
      <CommandList>
        <CommandEmpty>No spec found.</CommandEmpty>
        <CommandGroup heading="Mage">
          <CommandItem value="fire">Fire</CommandItem>
          <CommandItem value="frost">Frost</CommandItem>
          <CommandItem value="arcane">Arcane</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Fire')).toBeInTheDocument();
  },
};
