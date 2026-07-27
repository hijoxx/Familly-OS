import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { RadarChartBlock } from './radar-chart-block';

const data = [
  { axis: 'Damage', you: 78, top5: 95 },
  { axis: 'Survival', you: 65, top5: 88 },
  { axis: 'Stops', you: 82, top5: 92 },
  { axis: 'Movement', you: 55, top5: 80 },
  { axis: 'CDs', you: 70, top5: 90 },
];

const series = [
  { dataKey: 'you', label: 'You', color: '#3B82F6' },
  { dataKey: 'top5', label: 'Top 5%', color: '#8B5CF6' },
];

const meta: Meta<typeof RadarChartBlock> = {
  title: 'Blocks/Charts/RadarChart',
  component: RadarChartBlock,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof RadarChartBlock>;

const baseArgs = { title: 'Performance profile', data, angleKey: 'axis', series, className: 'w-96' };

export const Fill: Story = { args: { ...baseArgs, variant: 'fill' }, play: async ({ canvasElement }) => {
  await expect(within(canvasElement).getByText('Performance profile')).toBeInTheDocument();
} };
export const Lines: Story = { args: { ...baseArgs, variant: 'lines' } };
export const Dots: Story = { args: { ...baseArgs, variant: 'dots' } };
