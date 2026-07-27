import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '../checkbox';

describe('Checkbox', () => {
  it('renders the label and links it to the checkbox', () => {
    render(<Checkbox label="Accept terms" />);
    expect(screen.getByLabelText('Accept terms')).toBeInTheDocument();
  });

  it('toggles when clicked', async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Accept" onChange={onChange} />);

    const checkbox = screen.getByLabelText('Accept');
    expect(checkbox).not.toBeChecked();

    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onChange).toHaveBeenCalled();
  });

  it('respects the disabled prop', async () => {
    const onChange = vi.fn();
    render(<Checkbox label="Accept" disabled onChange={onChange} />);

    const checkbox = screen.getByLabelText('Accept');
    await userEvent.click(checkbox);

    expect(checkbox).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders the description and error texts', () => {
    render(
      <Checkbox label="Accept" description="See terms" error="You must accept" />,
    );
    expect(screen.getByText('See terms')).toBeInTheDocument();
    expect(screen.getByText('You must accept')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('reports the indeterminate state via data-state="indeterminate"', () => {
    render(<Checkbox label="Tri-state" indeterminate />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-state', 'indeterminate');
  });

  it('reports aria-checked="mixed" while indeterminate (a11y contract)', () => {
    render(<Checkbox label="Tri-state" indeterminate />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'mixed');
  });
});
