import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Input } from '../input';

describe('Input', () => {
  it('associates the label with the input via htmlFor', () => {
    render(<Input label="Email" placeholder="you@example.com" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('placeholder', 'you@example.com');
  });

  it('calls onChange as the user types and reflects the uncontrolled value', async () => {
    const onChange = vi.fn();
    render(<Input label="Email" onChange={onChange} />);

    const input = screen.getByLabelText('Email');
    await userEvent.type(input, 'a');

    expect(onChange).toHaveBeenCalled();
    expect(input).toHaveValue('a');
  });

  it('marks the input invalid and renders the error text when error is set', () => {
    render(<Input label="Email" error="Invalid email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Invalid email')).toBeInTheDocument();
  });

  it('renders hint text but hides it when an error is present', () => {
    const { rerender } = render(<Input label="Email" hint="We never spam." />);
    expect(screen.getByText('We never spam.')).toBeInTheDocument();

    rerender(<Input label="Email" hint="We never spam." error="Required" />);
    expect(screen.queryByText('We never spam.')).not.toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('disables the input and prevents typing when disabled', async () => {
    const onChange = vi.fn();
    render(<Input label="Email" disabled value="" onChange={onChange} />);

    const input = screen.getByLabelText('Email');
    expect(input).toBeDisabled();

    await userEvent.type(input, 'a');
    expect(onChange).not.toHaveBeenCalled();
  });
});
