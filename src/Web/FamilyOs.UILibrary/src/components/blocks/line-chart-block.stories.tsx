import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { LineChartBlock } from './line-chart-block';

const data = [
  { week: 'S18', ilvl: 600, percentile: 40 },
  { week: 'S19', ilvl: 605, percentile: 55 },
  { week: 'S20', ilvl: 610, percentile: 68 },
  { week: 'S21', ilvl: 614, percentile: 75 },
  { week: 'S22', ilvl: 619, percentile: 82 },
];

const series = [
  { dataKey: 'ilvl', label: 'Item Level', color: '#8B5CF6' },
  { dataKey: 'percentile', label: 'Percentile', color: '#06B6D4' },
];

const meta: Meta<typeof LineChartBlock> = {
  title: 'Blocks/Charts/LineChart',
  component: LineChartBlock,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof LineChartBlock>;

const baseArgs = { title: 'Progression', data, xKey: 'week', series, className: 'w-96' };

export const Monotone: Story = { args: { ...baseArgs, curve: 'monotone' }, play: async ({ canvasElement }) => {
  await expect(within(canvasElement).getByText('Progression')).toBeInTheDocument();
} };
export const Linear: Story = { args: { ...baseArgs, curve: 'linear' } };
export const Step: Story = { args: { ...baseArgs, curve: 'step' } };
export const WithDots: Story = { args: { ...baseArgs, dots: true } };
