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
      { key: 'dungeon', header: 'Dungeon' },
      { key: 'keystone', header: 'Key' },
    ],
    data: [
      { id: '1', dungeon: 'Ara-Kara', keystone: '+18' },
      { id: '2', dungeon: 'Stonevault', keystone: '+17' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Ara-Kara')).toBeInTheDocument();
  },
};
