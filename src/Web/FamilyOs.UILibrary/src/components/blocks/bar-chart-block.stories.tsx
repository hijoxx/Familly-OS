import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { BarChartBlock } from './bar-chart-block';

const data = [
  { spec: 'Fire', stops: 22 },
  { spec: 'Frost', stops: 18 },
  { spec: 'Arcane', stops: 12 },
];

const stacked = [
  { week: 'S20', correct: 18, wasted: 4 },
  { week: 'S21', correct: 22, wasted: 3 },
  { week: 'S22', correct: 26, wasted: 2 },
];

const meta: Meta<typeof BarChartBlock> = {
  title: 'Blocks/Charts/BarChart',
  component: BarChartBlock,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof BarChartBlock>;

export const Vertical: Story = {
  args: {
    title: 'Stops per spec',
    data,
    xKey: 'spec',
    series: [{ dataKey: 'stops', label: 'Stops', color: '#3B82F6' }],
    className: 'w-96',
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Stops per spec')).toBeInTheDocument();
  },
};

export const Horizontal: Story = {
  args: {
    title: 'Stops per spec',
    data,
    xKey: 'spec',
    series: [{ dataKey: 'stops', label: 'Stops', color: '#3B82F6' }],
    orientation: 'horizontal',
    className: 'w-96',
  },
};

export const Stacked: Story = {
  args: {
    title: 'Correct vs wasted stops',
    data: stacked,
    xKey: 'week',
    stack: true,
    series: [
      { dataKey: 'correct', label: 'Correct', color: '#10B981' },
      { dataKey: 'wasted', label: 'Wasted', color: '#EF4444' },
    ],
    className: 'w-96',
  },
};

export const Multiple: Story = {
  args: {
    title: 'Correct vs wasted stops',
    data: stacked,
    xKey: 'week',
    series: [
      { dataKey: 'correct', label: 'Correct', color: '#10B981' },
      { dataKey: 'wasted', label: 'Wasted', color: '#EF4444' },
    ],
    className: 'w-96',
  },
};
