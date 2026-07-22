import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InputGroup } from '../input-group';

describe('InputGroup', () => {
  it('renders the input child', () => {
    render(
      <InputGroup>
        <input aria-label="email" placeholder="you@example.com" />
      </InputGroup>,
    );
    expect(screen.getByLabelText('email')).toBeInTheDocument();
  });

  it('renders the left and right addons', () => {
    render(
      <InputGroup leftAddon="https://" rightAddon=".com">
        <input aria-label="site" />
      </InputGroup>,
    );
    expect(screen.getByText('https://')).toBeInTheDocument();
    expect(screen.getByText('.com')).toBeInTheDocument();
  });

  it('renders left and right inline elements', () => {
    render(
      <InputGroup
        leftElement={<span data-testid="left">L</span>}
        rightElement={<span data-testid="right">R</span>}
      >
        <input aria-label="x" />
      </InputGroup>,
    );
    expect(screen.getByTestId('left')).toBeInTheDocument();
    expect(screen.getByTestId('right')).toBeInTheDocument();
  });

  it('applies the destructive border when error is true', () => {
    const { container } = render(
      <InputGroup error>
        <input aria-label="x" />
      </InputGroup>,
    );
    expect(container.firstElementChild!.className).toMatch(/border-destructive/);
  });

  it('passes disabled down to its input child', () => {
    render(
      <InputGroup disabled>
        <input aria-label="x" />
      </InputGroup>,
    );
    expect(screen.getByLabelText('x')).toBeDisabled();
  });
});
