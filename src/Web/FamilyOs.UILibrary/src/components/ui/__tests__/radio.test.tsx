import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Radio, RadioGroup } from '../radio';

function ControlledGroup({
  onChange,
  disabled,
}: {
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState('a');
  return (
    <RadioGroup
      label="Pick one"
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
      disabled={disabled}
    >
      <Radio value="a" label="Alpha" />
      <Radio value="b" label="Beta" />
    </RadioGroup>
  );
}

describe('Radio + RadioGroup', () => {
  it('renders the group label and each radio', () => {
    render(<ControlledGroup />);
    expect(screen.getByText('Pick one')).toBeInTheDocument();
    expect(screen.getByLabelText('Alpha')).toBeInTheDocument();
    expect(screen.getByLabelText('Beta')).toBeInTheDocument();
  });

  it('reflects the controlled value', () => {
    render(<ControlledGroup />);
    expect(screen.getByLabelText('Alpha')).toBeChecked();
    expect(screen.getByLabelText('Beta')).not.toBeChecked();
  });

  it('changes the selection when a radio is clicked', async () => {
    const onChange = vi.fn();
    render(<ControlledGroup onChange={onChange} />);
    await userEvent.click(screen.getByLabelText('Beta'));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByLabelText('Beta')).toBeChecked();
  });

  it('renders an error message when provided', () => {
    render(
      <RadioGroup value="a" onChange={() => {}} error="You must pick one">
        <Radio value="a" label="Alpha" />
      </RadioGroup>,
    );
    expect(screen.getByText('You must pick one')).toBeInTheDocument();
  });

  it('disables all radios when group is disabled', async () => {
    const onChange = vi.fn();
    render(<ControlledGroup onChange={onChange} disabled />);
    const beta = screen.getByLabelText('Beta');
    expect(beta).toBeDisabled();
    await userEvent.click(beta);
    expect(onChange).not.toHaveBeenCalled();
  });
});
