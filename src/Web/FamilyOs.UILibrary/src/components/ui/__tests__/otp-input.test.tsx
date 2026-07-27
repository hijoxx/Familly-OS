import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { OtpInput } from '../otp-input';

function ControlledOtp({
  length = 4,
  onComplete,
}: {
  length?: number;
  onComplete?: (value: string) => void;
}) {
  const [value, setValue] = useState('');
  return (
    <OtpInput
      length={length}
      value={value}
      onChange={setValue}
      onComplete={onComplete}
    />
  );
}

describe('OtpInput', () => {
  it('renders one slot per length', () => {
    render(<ControlledOtp length={4} />);
    expect(screen.getByLabelText('Digit 1 of 4')).toBeInTheDocument();
    expect(screen.getByLabelText('Digit 2 of 4')).toBeInTheDocument();
    expect(screen.getByLabelText('Digit 3 of 4')).toBeInTheDocument();
    expect(screen.getByLabelText('Digit 4 of 4')).toBeInTheDocument();
  });

  it('respects a custom length prop', () => {
    render(<ControlledOtp length={6} />);
    expect(screen.getByLabelText('Digit 6 of 6')).toBeInTheDocument();
    expect(screen.queryByLabelText('Digit 7 of 7')).not.toBeInTheDocument();
  });

  it('fires onComplete with the full string when all slots filled', async () => {
    const onComplete = vi.fn();
    render(<ControlledOtp length={4} onComplete={onComplete} />);

    const first = screen.getByLabelText('Digit 1 of 4');
    first.focus();
    await userEvent.keyboard('1234');

    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('disables all slots when disabled', () => {
    render(<OtpInput length={4} disabled />);
    expect(screen.getByLabelText('Digit 1 of 4')).toBeDisabled();
    expect(screen.getByLabelText('Digit 4 of 4')).toBeDisabled();
  });

  it('renders an error message when provided', () => {
    render(<OtpInput length={4} error errorMessage="Invalid code" />);
    expect(screen.getByText('Invalid code')).toBeInTheDocument();
  });
});
