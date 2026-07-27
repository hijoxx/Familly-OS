import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { SearchBar } from './search-bar';

const meta: Meta<typeof SearchBar> = {
  title: 'Molecules/SearchBar',
  component: SearchBar,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof SearchBar>;

export const Default: Story = {
  args: { label: 'Search players', placeholder: 'name-foyer' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByPlaceholderText('name-foyer'), 'Florian');
    await expect(canvas.getByPlaceholderText('name-foyer')).toHaveValue('Florian');
  },
};
