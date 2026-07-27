import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RadialChartBlock } from '../radial-chart-block';

const data = [
  { key: 'progress', label: 'Progress', value: 78, color: '#3b82f6' },
  { key: 'remaining', label: 'Remaining', value: 22, color: '#e5e7eb' },
];

describe('RadialChartBlock', () => {
  it('renders title and description', () => {
    render(
      <RadialChartBlock
        title="Boss progress"
        description="Heroic"
        data={data}
      />,
    );

    expect(screen.getByText('Boss progress')).toBeInTheDocument();
    expect(screen.getByText('Heroic')).toBeInTheDocument();
  });

  it('renders stacked mode with center text without crashing', () => {
    const { container } = render(
      <RadialChartBlock
        title="Stacked"
        data={data}
        stacked
        centerLabel="Done"
        centerValue="78%"
      />,
    );
    expect(container.firstChild).toBeInTheDocument();
    expect(screen.getByText('Stacked')).toBeInTheDocument();
  });

  it('merges a custom className on the root card', () => {
    const { container } = render(
      <RadialChartBlock title="Foo" data={data} className="custom-radial" />,
    );
    expect(container.firstChild).toHaveClass('custom-radial');
  });
});
