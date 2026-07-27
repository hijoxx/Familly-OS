import { type ColumnDef } from '@tanstack/react-table';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataTable } from '../data-table';

interface Row {
  name: string;
  score: number;
}

const columns: ColumnDef<Row>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'score', header: 'Score' },
];

const dataset: Row[] = [
  { name: 'Alice', score: 90 },
  { name: 'Bob', score: 72 },
  { name: 'Carol', score: 81 },
];

function rowNames(): string[] {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent ?? '');
}

describe('DataTable', () => {
  it('renders headers and rows from the data', () => {
    render(
      <DataTable
        columns={columns}
        data={[
          { name: 'Alice', score: 90 },
          { name: 'Bob', score: 72 },
        ]}
      />,
    );
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Score')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('renders the empty fallback when data is empty', () => {
    render(<DataTable columns={columns} data={[]} emptyMessage="Nothing yet" />);
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
  });

  it('sorts rows when a sortable header is clicked', async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={dataset} enableSorting />);

    await user.click(screen.getByRole('button', { name: /Name/ }));
    expect(rowNames()).toEqual(['Alice', 'Bob', 'Carol']);

    await user.click(screen.getByRole('button', { name: /Name/ }));
    expect(rowNames()).toEqual(['Carol', 'Bob', 'Alice']);
  });

  it('filters rows from the global filter input', async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={dataset} enableFiltering filterPlaceholder="Search" />);

    await user.type(screen.getByPlaceholderText('Search'), 'Bob');
    expect(rowNames()).toEqual(['Bob']);
  });

  it('paginates rows and navigates between pages', async () => {
    const user = userEvent.setup();
    render(<DataTable columns={columns} data={dataset} enablePagination pageSize={2} />);

    expect(rowNames()).toEqual(['Alice', 'Bob']);

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(rowNames()).toEqual(['Carol']);
  });
});
