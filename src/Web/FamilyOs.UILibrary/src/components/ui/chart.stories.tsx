import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Bar, BarChart, XAxis } from 'recharts';
import { ChartContainer, type ChartConfig } from './chart';

const meta: Meta<typeof ChartContainer> = {
  title: 'Molecules/Chart',
  component: ChartContainer,
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<typeof ChartContainer>;

const config: ChartConfig = { stops: { label: 'Stops', color: '#0F766E' } };
const data = [
  { week: 'S18', stops: 12 },
  { week: 'S19', stops: 18 },
  { week: 'S20', stops: 22 },
  { week: 'S21', stops: 25 },
];

export const Bars: Story = {
  render: () => (
    <ChartContainer config={config} className="h-48 w-96">
      <BarChart data={data}>
        <XAxis dataKey="week" />
        <Bar dataKey="stops" fill="var(--color-stops)" />
      </BarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.recharts-responsive-container')).not.toBeNull();
  },
};
