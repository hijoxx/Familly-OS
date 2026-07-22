import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Textarea } from '../textarea';

describe('Textarea', () => {
  it('renders the label and links it to the textarea', () => {
    render(<Textarea label="Bio" />);
    expect(screen.getByLabelText('Bio')).toBeInTheDocument();
  });

  it('fires onChange when the user types', async () => {
    const onChange = vi.fn();
    render(<Textarea label="Bio" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Bio'), 'hi');
    expect(onChange).toHaveBeenCalled();
  });

  it('respects the disabled prop', async () => {
    render(<Textarea label="Bio" disabled />);
    const ta = screen.getByLabelText('Bio');
    expect(ta).toBeDisabled();
  });

  it('renders error text and sets aria-invalid', () => {
    render(<Textarea label="Bio" error="Too short" />);
    expect(screen.getByLabelText('Bio')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Too short')).toBeInTheDocument();
  });

  it('renders hint text when no error is present', () => {
    render(<Textarea label="Bio" hint="Max 200 chars" />);
    expect(screen.getByText('Max 200 chars')).toBeInTheDocument();
  });
});
