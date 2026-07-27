import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from '../switch';

function ControlledSwitch({ onChange }: { onChange?: (next: boolean) => void }) {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      label="Notifications"
      checked={checked}
      onChange={(e) => {
        setChecked(e.target.checked);
        onChange?.(e.target.checked);
      }}
    />
  );
}

describe('Switch', () => {
  it('renders with the switch role and label', () => {
    render(<Switch label="Notifications" />);
    expect(screen.getByRole('switch', { name: 'Notifications' })).toBeInTheDocument();
  });

  it('toggles checked state on click', async () => {
    render(<ControlledSwitch />);
    const sw = screen.getByRole('switch');
    expect(sw).not.toBeChecked();
    await userEvent.click(sw);
    expect(sw).toBeChecked();
  });

  it('calls onChange when toggled', async () => {
    const onChange = vi.fn();
    render(<ControlledSwitch onChange={onChange} />);
    await userEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('does not toggle when disabled', async () => {
    const onChange = vi.fn();
    render(<Switch label="Notifications" disabled onChange={onChange} />);
    const sw = screen.getByRole('switch');
    expect(sw).toBeDisabled();
    await userEvent.click(sw);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders the description text', () => {
    render(<Switch label="Notifications" description="Email me daily" />);
    expect(screen.getByText('Email me daily')).toBeInTheDocument();
  });
});
