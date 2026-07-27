import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PieChartBlock } from '../pie-chart-block';

const data = [
  { key: 'kicks', label: 'Kicks landed', value: 18, color: '#22c55e' },
  { key: 'missed', label: 'Kicks missed', value: 4, color: '#ef4444' },
  { key: 'wasted', label: 'Wasted', value: 2, color: '#f59e0b' },
];

describe('PieChartBlock', () => {
  it('renders title and description', () => {
    render(
      <PieChartBlock
        title="Interrupts breakdown"
        description="Last run"
        data={data}
      />,
    );

    expect(screen.getByText('Interrupts breakdown')).toBeInTheDocument();
    expect(screen.getByText('Last run')).toBeInTheDocument();
  });

  it('renders as a donut without crashing', () => {
    const { container } = render(
      <PieChartBlock
        title="Donut"
        data={data}
        donut={0.5}
        centerLabel="Interrupts"
        centerValue="24"
      />,
    );
    expect(container.firstChild).toBeInTheDocument();
    expect(screen.getByText('Donut')).toBeInTheDocument();
  });

  it('merges a custom className on the root card', () => {
    const { container } = render(
      <PieChartBlock title="Foo" data={data} className="custom-pie" />,
    );
    expect(container.firstChild).toHaveClass('custom-pie');
  });
});
