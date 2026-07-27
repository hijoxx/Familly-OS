import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BarChartBlock } from '../bar-chart-block';

const data = [
  { boss: 'Ulgrax', kills: 12, wipes: 5 },
  { boss: 'Bloodbound', kills: 8, wipes: 9 },
];

const series = [
  { dataKey: 'kills', label: 'Kills', color: '#22c55e' },
  { dataKey: 'wipes', label: 'Wipes', color: '#ef4444' },
];

describe('BarChartBlock', () => {
  it('renders title and description', () => {
    render(
      <BarChartBlock
        title="Boss attempts"
        description="This week"
        data={data}
        xKey="boss"
        series={series}
      />,
    );

    expect(screen.getByText('Boss attempts')).toBeInTheDocument();
    expect(screen.getByText('This week')).toBeInTheDocument();
  });

  it('renders in horizontal orientation without crashing', () => {
    const { container } = render(
      <BarChartBlock
        title="Horiz"
        data={data}
        xKey="boss"
        series={series}
        orientation="horizontal"
      />,
    );
    expect(container.firstChild).toBeInTheDocument();
    expect(screen.getByText('Horiz')).toBeInTheDocument();
  });

  it('merges a custom className on the root card', () => {
    const { container } = render(
      <BarChartBlock
        title="Foo"
        data={data}
        xKey="boss"
        series={series}
        className="custom-bar"
      />,
    );
    expect(container.firstChild).toHaveClass('custom-bar');
  });
});
