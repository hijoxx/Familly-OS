import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { PieChartBlock } from './pie-chart-block';

const data = [
  { key: 'correct', label: 'Correct', value: 28, color: '#10B981' },
  { key: 'acceptable', label: 'Acceptable', value: 12, color: '#3B82F6' },
  { key: 'wasted', label: 'Wasted', value: 4, color: '#EF4444' },
];

const meta: Meta<typeof PieChartBlock> = {
  title: 'Blocks/Charts/PieChart',
  component: PieChartBlock,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof PieChartBlock>;

export const Pie: Story = {
  args: { title: 'Stop justness', data, className: 'w-72' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Stop justness')).toBeInTheDocument();
  },
};

export const Donut: Story = {
  args: { title: 'Stop justness', data, donut: 0.6, className: 'w-72' },
};

export const DonutWithText: Story = {
  args: {
    title: 'Stop justness',
    data,
    donut: 0.6,
    centerValue: '44',
    centerLabel: 'stops',
    className: 'w-72',
  },
};
