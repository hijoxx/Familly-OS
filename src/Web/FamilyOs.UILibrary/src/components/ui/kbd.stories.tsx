import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd, KeySymbols } from './kbd';

const meta: Meta<typeof Kbd> = {
  title: 'Atoms/Kbd',
  component: Kbd,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Kbd>;

export const Single: Story = { args: { children: 'Enter' } };
export const Chord: Story = {
  render: () => (
    <span className="inline-flex items-center gap-1">
      <Kbd>{KeySymbols.cmd}</Kbd>
      <Kbd>K</Kbd>
    </span>
  ),
};
