import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RadarChartBlock } from '../radar-chart-block';

const data = [
  { axis: 'Damage', player: 80, top5: 95 },
  { axis: 'Healing', player: 60, top5: 70 },
  { axis: 'Mechanics', player: 75, top5: 90 },
  { axis: 'Interrupts', player: 50, top5: 88 },
];

const series = [
  { dataKey: 'player', label: 'You', color: '#3b82f6' },
  { dataKey: 'top5', label: 'Top 5%', color: '#22c55e' },
];

describe('RadarChartBlock', () => {
  it('renders title and description', () => {
    render(
      <RadarChartBlock
        title="Profile radar"
        description="Player vs top 5%"
        data={data}
        angleKey="axis"
        series={series}
      />,
    );

    expect(screen.getByText('Profile radar')).toBeInTheDocument();
    expect(screen.getByText('Player vs top 5%')).toBeInTheDocument();
  });

  it('renders with the `lines` variant without crashing', () => {
    const { container } = render(
      <RadarChartBlock
        title="Lines"
        data={data}
        angleKey="axis"
        series={series}
        variant="lines"
      />,
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('merges a custom className on the root card', () => {
    const { container } = render(
      <RadarChartBlock
        title="Foo"
        data={data}
        angleKey="axis"
        series={series}
        className="custom-radar"
      />,
    );
    expect(container.firstChild).toHaveClass('custom-radar');
  });
});
