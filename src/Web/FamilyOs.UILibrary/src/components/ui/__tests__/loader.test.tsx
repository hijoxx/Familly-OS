import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Loader } from '../loader';

describe('Loader', () => {
  it('renders with a default aria-label of "Loading"', () => {
    render(<Loader />);
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });

  it('uses a custom label when provided', () => {
    render(<Loader label="Fetching data" />);
    expect(screen.getByLabelText('Fetching data')).toBeInTheDocument();
    expect(screen.getByText('Fetching data')).toBeInTheDocument();
  });

  it('applies the requested color class', () => {
    render(<Loader color="white" />);
    expect(screen.getByLabelText('Loading')).toHaveClass('text-white');
  });

  it('merges a custom className', () => {
    render(<Loader className="custom-class" />);
    const el = screen.getByLabelText('Loading');
    expect(el).toHaveClass('custom-class');
    expect(el.className).toMatch(/inline-flex/);
  });

  it('renders the dots variant with bouncing children', () => {
    const { container } = render(<Loader variant="dots" />);
    const dots = container.querySelectorAll('.animate-bounce');
    expect(dots.length).toBe(3);
  });
});
