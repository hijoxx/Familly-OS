import type { Meta, StoryObj } from '@storybook/react';
import { Grid } from './grid';

const meta = {
  title: 'Templates/Grid',
  component: Grid,
  tags: ['autodocs'],
  argTypes: {
    columns: { control: 'select', options: [1, 2, 3, 4, 5, 6, 12, 'auto'] },
    gap: { control: 'radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

const Cell = ({ n }: { n: number }) => (
  <div className="rounded-md border border-border bg-card p-4 text-center text-sm">Cell {n}</div>
);

const cells = (count: number) => Array.from({ length: count }).map((_, i) => <Cell key={i} n={i + 1} />);

export const Auto: Story = { args: { columns: 'auto', gap: 'md', children: cells(8) } };
export const ThreeColumns: Story = { args: { columns: 3, gap: 'md', children: cells(6) } };
export const FourColumns: Story = { args: { columns: 4, gap: 'sm', children: cells(8) } };

export const WithItemSpans: Story = {
  args: {
    columns: 6,
    gap: 'md',
    children: (
      <>
        <Grid.Item colSpan={6}>
          <div className="rounded-md border border-border bg-card p-4 text-center text-sm">Spans 6 columns</div>
        </Grid.Item>
        <Grid.Item colSpan={3}>
          <div className="rounded-md border border-border bg-card p-4 text-center text-sm">Spans 3</div>
        </Grid.Item>
        <Grid.Item colSpan={3}>
          <div className="rounded-md border border-border bg-card p-4 text-center text-sm">Spans 3</div>
        </Grid.Item>
      </>
    ),
  },
};
