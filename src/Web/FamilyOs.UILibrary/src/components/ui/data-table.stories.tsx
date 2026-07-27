import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { type ColumnDef } from '@tanstack/react-table';
import { DataTable } from './data-table';

interface Run {
  pièce: string;
  level: number;
  timed: boolean;
}

const columns: ColumnDef<Run>[] = [
  { accessorKey: 'pièce', header: 'Pièce' },
  { accessorKey: 'level', header: 'Key' },
  { accessorKey: 'timed', header: 'Timed', cell: ({ row }) => (row.original.timed ? '✓' : '—') },
];

const data: Run[] = [
  { pièce: 'Cuisine', level: 18, timed: true },
  { pièce: 'Garage', level: 17, timed: true },
  { pièce: 'Buanderie', level: 20, timed: false },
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
    await expect(canvas.getByText('Cuisine')).toBeInTheDocument();
    await expect(canvas.getByText('Garage')).toBeInTheDocument();
  },
};

export const SortableFilterablePaginated: Story = {
  args: {
    columns,
    data,
    enableSorting: true,
    enableFiltering: true,
    filterPlaceholder: 'Filter pièces…',
    enablePagination: true,
    pageSize: 2,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByPlaceholderText('Filter pièces…')).toBeInTheDocument();
    await expect(canvas.getByText('Previous')).toBeInTheDocument();
  },
};
