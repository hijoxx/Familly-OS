import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateTimePicker } from '../date-time-picker';

describe('DateTimePicker', () => {
  it('renders the date trigger plus hour and minute selects', () => {
    render(<DateTimePicker placeholder="Pick a date" />);

    expect(screen.getByRole('button', { name: /pick a date/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Hours' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Minutes' })).toBeInTheDocument();
  });

  it('reflects the time of the controlled value on the selects', () => {
    render(<DateTimePicker value={new Date(2026, 4, 21, 20, 30)} onValueChange={vi.fn()} />);

    expect(screen.getByRole('combobox', { name: 'Hours' })).toHaveTextContent('20');
    expect(screen.getByRole('combobox', { name: 'Minutes' })).toHaveTextContent('30');
  });
});
