import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LineChartBlock } from '../line-chart-block';

const data = [
  { day: 'Mon', dps: 800 },
  { day: 'Tue', dps: 950 },
  { day: 'Wed', dps: 1100 },
];

const series = [{ dataKey: 'dps', label: 'DPS', color: '#3b82f6' }];

describe('LineChartBlock', () => {
  it('renders title and description', () => {
    render(
      <LineChartBlock
        title="DPS progression"
        description="Last 3 days"
        data={data}
        xKey="day"
        series={series}
      />,
    );

    expect(screen.getByText('DPS progression')).toBeInTheDocument();
    expect(screen.getByText('Last 3 days')).toBeInTheDocument();
  });

  it('renders with dots enabled without crashing', () => {
    const { container } = render(
      <LineChartBlock title="t" data={data} xKey="day" series={series} dots />,
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('merges a custom className on the root card', () => {
    const { container } = render(
      <LineChartBlock
        title="Foo"
        data={data}
        xKey="day"
        series={series}
        className="custom-line"
      />,
    );
    expect(container.firstChild).toHaveClass('custom-line');
  });
});
