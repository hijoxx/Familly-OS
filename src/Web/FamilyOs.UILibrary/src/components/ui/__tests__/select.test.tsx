import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select, type SelectOption } from '../select';

const options: SelectOption[] = [
  { value: 'mage', label: 'Mage' },
  { value: 'paladin', label: 'Paladin' },
  { value: 'priest', label: 'Priest', disabled: true },
];

describe('Select', () => {
  it('renders the label and a combobox trigger', () => {
    render(<Select label="Class" options={options} placeholder="Pick a class" />);
    expect(screen.getByText('Class')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Class' })).toBeInTheDocument();
  });

  it('displays the placeholder when no value is selected', () => {
    render(<Select label="Class" options={options} placeholder="Pick a class" />);
    expect(screen.getByText('Pick a class')).toBeInTheDocument();
  });

  it('renders the selected option label', () => {
    render(<Select label="Class" options={options} value="paladin" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Paladin');
  });

  it('marks the trigger as disabled when configured', () => {
    render(<Select label="Class" options={options} disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('reports collapsed state via aria-expanded by default', () => {
    render(<Select label="Class" options={options} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders error text and sets aria-invalid on the trigger', () => {
    render(<Select label="Class" options={options} error="Pick one" />);
    const trigger = screen.getByRole('combobox', { name: 'Class' });
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Pick one')).toBeInTheDocument();
  });

  it('adds an asterisk when required', () => {
    const { container } = render(
      <Select label="Class" options={options} required placeholder="Pick" />,
    );
    expect(container.querySelector('label')?.textContent).toContain('*');
  });

  it('calls onValueChange (Radix) and onChange (legacy alias) on selection', async () => {
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    render(
      <Select
        label="Class"
        options={options}
        onValueChange={onValueChange}
        onChange={onChange}
        placeholder="Pick"
      />,
    );

    await userEvent.click(screen.getByRole('combobox', { name: 'Class' }));
    // Radix Select renders items in a portal — wait for them to appear.
    const mageOption = await screen.findByRole('option', { name: 'Mage' });
    await userEvent.click(mageOption);

    expect(onValueChange).toHaveBeenCalledWith('mage');
    expect(onChange).toHaveBeenCalledWith('mage');
  });
});
