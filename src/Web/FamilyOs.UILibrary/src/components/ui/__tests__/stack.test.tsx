import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Stack } from '../stack';

describe('Stack', () => {
  it('renders its children', () => {
    render(
      <Stack>
        <span>One</span>
        <span>Two</span>
      </Stack>,
    );
    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.getByText('Two')).toBeInTheDocument();
  });

  it('uses flex-col by default (vertical direction)', () => {
    const { container } = render(
      <Stack>
        <span>x</span>
      </Stack>,
    );
    expect(container.firstChild).toHaveClass('flex-col');
  });

  it('uses flex-row when direction is horizontal', () => {
    const { container } = render(
      <Stack direction="horizontal">
        <span>x</span>
      </Stack>,
    );
    expect(container.firstChild).toHaveClass('flex-row');
  });

  it('applies the requested spacing class', () => {
    const { container } = render(
      <Stack spacing="xl">
        <span>x</span>
      </Stack>,
    );
    expect(container.firstChild).toHaveClass('gap-8');
  });

  it('applies flex-wrap when wrap is true and merges className', () => {
    const { container } = render(
      <Stack wrap className="custom-class">
        <span>x</span>
      </Stack>,
    );
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass('flex-wrap');
    expect(el).toHaveClass('custom-class');
  });
});
