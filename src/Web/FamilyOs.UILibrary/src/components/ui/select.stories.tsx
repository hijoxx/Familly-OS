import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Select } from './select';

const meta: Meta<typeof Select> = {
  title: 'Atoms/Select',
  component: Select,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
  args: {
    label: 'Catégorie',
    options: [
      { value: 'fire', label: 'Fire' },
      { value: 'frost', label: 'Frost' },
      { value: 'arcane', label: 'Arcane' },
    ],
    placeholder: 'Choose…',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Catégorie')).toBeInTheDocument();
  },
};
