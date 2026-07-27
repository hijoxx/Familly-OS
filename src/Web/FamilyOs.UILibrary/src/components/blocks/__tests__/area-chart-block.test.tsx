import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AreaChartBlock } from '../area-chart-block';

const data = [
  { month: 'Jan', alpha: 10, beta: 4 },
  { month: 'Feb', alpha: 14, beta: 6 },
  { month: 'Mar', alpha: 9, beta: 8 },
];

const series = [
  { dataKey: 'alpha', label: 'Alpha series', color: '#3b82f6' },
  { dataKey: 'beta', label: 'Beta series', color: '#f59e0b' },
];

describe('AreaChartBlock', () => {
  it('renders title and description', () => {
    render(
      <AreaChartBlock
        title="Trends over time"
        description="Weekly progression"
        data={data}
        xKey="month"
        series={series}
      />,
    );

    expect(screen.getByText('Trends over time')).toBeInTheDocument();
    expect(screen.getByText('Weekly progression')).toBeInTheDocument();
  });

  it('renders without crashing when no title is provided', () => {
    const { container } = render(
      <AreaChartBlock data={data} xKey="month" series={series} />,
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('merges a custom className on the root card', () => {
    const { container } = render(
      <AreaChartBlock
        title="Foo"
        data={data}
        xKey="month"
        series={series}
        className="custom-area"
      />,
    );
    expect(container.firstChild).toHaveClass('custom-area');
  });
});
