import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { RadialChartBlock } from './radial-chart-block';

const meta: Meta<typeof RadialChartBlock> = {
  title: 'Blocks/Charts/RadialChart',
  component: RadialChartBlock,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof RadialChartBlock>;

export const SingleArc: Story = {
  args: {
    title: 'Percentile',
    data: [{ key: 'pct', label: 'Top 5%', value: 95, color: '#8B5CF6' }],
    centerValue: '95',
    centerLabel: 'percentile',
    className: 'w-72',
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Percentile')).toBeInTheDocument();
  },
};

export const Stacked: Story = {
  args: {
    title: 'Stop breakdown',
    data: [
      { key: 'correct', label: 'Correct', value: 28, color: '#10B981' },
      { key: 'acceptable', label: 'Acceptable', value: 12, color: '#3B82F6' },
      { key: 'wasted', label: 'Wasted', value: 4, color: '#EF4444' },
    ],
    stacked: true,
    centerValue: '44',
    centerLabel: 'stops',
    className: 'w-72',
  },
};
