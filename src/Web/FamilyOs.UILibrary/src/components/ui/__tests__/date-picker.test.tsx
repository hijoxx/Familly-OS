import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DatePicker } from '../date-picker';

describe('DatePicker', () => {
  it('renders a placeholder when no date is selected', () => {
    render(<DatePicker placeholder="Pick a date" />);
    expect(screen.getByRole('button', { name: /pick a date/i })).toBeInTheDocument();
  });

  it('renders the formatted selected date', () => {
    render(<DatePicker value={new Date(2026, 4, 21)} />);
    expect(screen.getByRole('button').textContent).toMatch(/2026/);
  });

  it('opens the calendar grid when the trigger is clicked', async () => {
    render(<DatePicker placeholder="Pick a date" />);
    await userEvent.click(screen.getByRole('button'));
    expect(await screen.findByRole('grid')).toBeInTheDocument();
  });
});
