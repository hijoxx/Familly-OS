import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { LineChartBlock } from './line-chart-block';

const data = [
  { week: 'S18', niveau: 600, score: 40 },
  { week: 'S19', niveau: 605, score: 55 },
  { week: 'S20', niveau: 610, score: 68 },
  { week: 'S21', niveau: 614, score: 75 },
  { week: 'S22', niveau: 619, score: 82 },
];

const series = [
  { dataKey: 'niveau', label: 'Item Level', color: '#8B5CF6' },
  { dataKey: 'score', label: 'Score', color: '#06B6D4' },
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
