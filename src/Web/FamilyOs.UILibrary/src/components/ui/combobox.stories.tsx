import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Combobox } from './combobox';

const meta: Meta<typeof Combobox> = {
  title: 'Molecules/Combobox',
  component: Combobox,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
  args: {
    options: [
      { value: 'fire', label: 'Fire' },
      { value: 'frost', label: 'Frost' },
      { value: 'arcane', label: 'Arcane' },
    ],
    placeholder: 'Choisir une catégorie',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('combobox', { name: /choisir une catégorie/i })).toBeInTheDocument();
  },
};
