import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { type ColumnDef } from '@tanstack/react-table';
import { DataTable } from './data-table';

interface Run {
  dungeon: string;
  level: number;
  timed: boolean;
}

const columns: ColumnDef<Run>[] = [
  { accessorKey: 'dungeon', header: 'Dungeon' },
  { accessorKey: 'level', header: 'Key' },
  { accessorKey: 'timed', header: 'Timed', cell: ({ row }) => (row.original.timed ? '✓' : '—') },
];

const data: Run[] = [
  { dungeon: 'Ara-Kara', level: 18, timed: true },
  { dungeon: 'Stonevault', level: 17, timed: true },
  { dungeon: 'City of Threads', level: 20, timed: false },
];

const meta: Meta<typeof DataTable> = {
  title: 'Organisms/DataTable',
  component: DataTable,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof DataTable<Run, unknown>>;

export const Runs: Story = {
  args: { columns, data },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Ara-Kara')).toBeInTheDocument();
    await expect(canvas.getByText('Stonevault')).toBeInTheDocument();
  },
};

export const SortableFilterablePaginated: Story = {
  args: {
    columns,
    data,
    enableSorting: true,
    enableFiltering: true,
    filterPlaceholder: 'Filter dungeons…',
    enablePagination: true,
    pageSize: 2,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByPlaceholderText('Filter dungeons…')).toBeInTheDocument();
    await expect(canvas.getByText('Previous')).toBeInTheDocument();
  },
};
