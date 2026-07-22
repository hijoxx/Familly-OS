import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Calendar } from '../calendar';

describe('Calendar', () => {
  it('renders a month grid', () => {
    render(<Calendar mode="single" />);
    expect(screen.getByRole('grid')).toBeInTheDocument();
  });

  it('marks the selected day with aria-selected', () => {
    const today = new Date(2026, 4, 21);
    render(<Calendar mode="single" selected={today} defaultMonth={today} />);
    const selected = document.querySelector('[aria-selected="true"]');
    expect(selected).not.toBeNull();
    expect(selected?.textContent).toBe('21');
  });
});
