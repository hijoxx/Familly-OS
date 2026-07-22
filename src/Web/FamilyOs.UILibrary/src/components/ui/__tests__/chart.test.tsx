import { render } from '@testing-library/react';
import { Bar, BarChart, XAxis } from 'recharts';
import { describe, expect, it } from 'vitest';
import { ChartContainer, type ChartConfig } from '../chart';

const config: ChartConfig = {
  views: { label: 'Views', color: '#0F766E' },
};

const data = [
  { month: 'Jan', views: 10 },
  { month: 'Feb', views: 25 },
];

describe('ChartContainer', () => {
  it('renders a ResponsiveContainer with the supplied chart', () => {
    const { container } = render(
      <ChartContainer config={config} className="h-32 w-64">
        <BarChart data={data}>
          <XAxis dataKey="month" />
          <Bar dataKey="views" fill="var(--color-views)" />
        </BarChart>
      </ChartContainer>,
    );
    expect(container.querySelector('.recharts-responsive-container')).not.toBeNull();
  });

  it('emits a chart-style block with the configured color', () => {
    const { container } = render(
      <ChartContainer config={config}>
        <BarChart data={data} />
      </ChartContainer>,
    );
    const style = container.querySelector('style');
    expect(style?.textContent).toContain('--color-views: #0F766E');
  });
});
