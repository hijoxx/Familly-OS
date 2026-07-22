import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Container } from '../container';

describe('Container', () => {
  it('renders its children', () => {
    render(
      <Container>
        <span>Hello</span>
      </Container>,
    );
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('applies the requested size class', () => {
    const { container } = render(
      <Container size="sm">
        <span>x</span>
      </Container>,
    );
    expect(container.firstChild).toHaveClass('max-w-2xl');
  });

  it('omits padding when padding is false', () => {
    const { container } = render(
      <Container padding={false}>
        <span>x</span>
      </Container>,
    );
    expect(container.firstChild).not.toHaveClass('px-4');
  });

  it('omits the centered class when centered is false', () => {
    const { container } = render(
      <Container centered={false}>
        <span>x</span>
      </Container>,
    );
    expect(container.firstChild).not.toHaveClass('mx-auto');
  });

  it('merges a custom className', () => {
    const { container } = render(
      <Container className="custom-class">
        <span>x</span>
      </Container>,
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
