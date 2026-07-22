import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Spacer } from '../spacer';

describe('Spacer', () => {
  it('renders an aria-hidden element by default', () => {
    const { container } = render(<Spacer />);
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveAttribute('aria-hidden', 'true');
  });

  it('applies the requested size class', () => {
    const { container } = render(<Spacer size="xl" />);
    expect(container.firstChild).toHaveClass('size-8');
  });

  it('does not use the inline-block class by default (vertical)', () => {
    const { container } = render(<Spacer />);
    expect(container.firstChild).not.toHaveClass('inline-block');
  });

  it('uses the inline-block class when axis is horizontal', () => {
    const { container } = render(<Spacer axis="horizontal" />);
    expect(container.firstChild).toHaveClass('inline-block');
  });

  it('merges a custom className', () => {
    const { container } = render(<Spacer className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
