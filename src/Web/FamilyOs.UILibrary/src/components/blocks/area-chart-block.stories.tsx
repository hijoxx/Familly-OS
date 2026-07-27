import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { AreaChartBlock } from './area-chart-block';

const data = [
  { week: 'S18', timed: 12, untimed: 5 },
  { week: 'S19', timed: 18, untimed: 4 },
  { week: 'S20', timed: 22, untimed: 3 },
  { week: 'S21', timed: 25, untimed: 2 },
  { week: 'S22', timed: 28, untimed: 2 },
];

const series = [
  { dataKey: 'timed', label: 'Timed', color: '#10B981' },
  { dataKey: 'untimed', label: 'Untimed', color: '#F59E0B' },
];

const meta: Meta<typeof AreaChartBlock> = {
  title: 'Blocks/Charts/AreaChart',
  component: AreaChartBlock,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof AreaChartBlock>;

const baseArgs = { title: 'Weekly runs', description: 'Last 5 weeks', data, xKey: 'week', series, className: 'w-96' };

export const Natural: Story = { args: { ...baseArgs, curve: 'natural' }, play: async ({ canvasElement }) => {
  await expect(within(canvasElement).getByText('Weekly runs')).toBeInTheDocument();
} };
export const Linear: Story = { args: { ...baseArgs, curve: 'linear' } };
export const Step: Story = { args: { ...baseArgs, curve: 'step' } };
export const Stacked: Story = { args: { ...baseArgs, stack: 'normal' } };
export const StackedExpanded: Story = { args: { ...baseArgs, stack: 'expanded' } };
