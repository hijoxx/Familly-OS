import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Table } from './table';

const meta: Meta<typeof Table> = {
  title: 'Organisms/Table',
  component: Table,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof Table>;

export const Default: Story = {
  args: {
    columns: [
      { key: 'pièce', header: 'Pièce' },
      { key: 'priorité', header: 'Key' },
    ],
    data: [
      { id: '1', pièce: 'Cuisine', priorité: '+18' },
      { id: '2', pièce: 'Garage', priorité: '+17' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Cuisine')).toBeInTheDocument();
  },
};
