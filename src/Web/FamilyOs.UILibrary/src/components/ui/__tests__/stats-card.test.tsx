import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatsCard } from '../stats-card';

describe('StatsCard', () => {
  it('renders the value and label', () => {
    render(<StatsCard value={42} label="kicks landed" />);
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('kicks landed')).toBeInTheDocument();
  });

  it('renders the default success glyph for the success variant', () => {
    render(<StatsCard value="100%" label="parses" variant="success" />);
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('renders a custom icon when provided', () => {
    render(
      <StatsCard
        value="5"
        label="errors"
        variant="error"
        icon={<span data-testid="custom-icon">X</span>}
      />,
    );
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('applies the warning variant border class', () => {
    const { container } = render(
      <StatsCard value={1} label="warnings" variant="warning" />,
    );
    expect(container.firstElementChild!.className).toMatch(/border-warning/);
  });

  it('renders the progress segments when progress is provided', () => {
    const { container } = render(
      <StatsCard value={1} label="x" progress={50} />,
    );
    // 24 segments total
    const segments = container.querySelectorAll('div.mt-2 > span');
    expect(segments).toHaveLength(24);
  });
});
