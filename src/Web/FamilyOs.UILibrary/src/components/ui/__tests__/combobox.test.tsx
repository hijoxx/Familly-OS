import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Combobox } from '../combobox';

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
];

describe('Combobox', () => {
  it('renders a combobox trigger with the placeholder text', () => {
    render(<Combobox options={options} placeholder="Pick a fruit" />);
    const trigger = screen.getByRole('combobox');
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveTextContent('Pick a fruit');
  });

  it('displays the selected option label', () => {
    render(<Combobox options={options} value="banana" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
  });

  it('reflects the disabled prop', () => {
    render(<Combobox options={options} disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('reports the collapsed state via aria-expanded by default', () => {
    render(<Combobox options={options} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });
});
